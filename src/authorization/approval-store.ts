import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { getDatabase } from "@/lib/db.server";
import type { Capability } from "./permissions";

export const approvalSensitiveCapabilities = [
  "provider:paid-execution",
  "content:publish",
  "wallet:transact",
  "system:configure",
] as const satisfies readonly Capability[];

export type ApprovalSensitiveCapability =
  (typeof approvalSensitiveCapabilities)[number];

export function isApprovalSensitiveCapability(
  value: unknown,
): value is ApprovalSensitiveCapability {
  return approvalSensitiveCapabilities.some((item) => item === value);
}

function stableJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableJson(record[key])}`).join(",")}}`;
}

export function hashApprovalPayload(payload: Record<string, unknown>): string {
  return createHash("sha256").update(stableJson(payload)).digest("hex");
}

export async function createApprovalRequest(input: {
  creatorId: string;
  capability: ApprovalSensitiveCapability;
  action: string;
  payload: Record<string, unknown>;
}) {
  const sql = getDatabase();
  const id = randomUUID();
  const payloadHash = hashApprovalPayload(input.payload);
  const [record] = await sql`
    WITH inserted AS (
      INSERT INTO approval_records
        (id, creator_id, capability, action, payload, payload_hash, status, created_by, expires_at)
      VALUES
        (${id}::uuid, ${input.creatorId}, ${input.capability}, ${input.action},
         ${JSON.stringify(input.payload)}::jsonb, ${payloadHash}, 'pending',
         ${input.creatorId}, now() + interval '15 minutes')
      RETURNING *
    ),
    logged AS (
      INSERT INTO approval_audit_events
        (approval_id, creator_id, event_type, details)
      SELECT id, creator_id, 'requested',
        jsonb_build_object('capability', capability, 'action', action, 'payload_hash', payload_hash)
      FROM inserted
      RETURNING id
    )
    SELECT inserted.* FROM inserted
  `;
  return record;
}

export async function listApprovalRequests(creatorId: string) {
  const sql = getDatabase();
  return sql`
    SELECT id, capability, action, payload, payload_hash, status,
           created_at, expires_at, decided_at, consumed_at
    FROM approval_records
    WHERE creator_id = ${creatorId}
    ORDER BY created_at DESC
    LIMIT 50
  `;
}

export async function decideApproval(input: {
  id: string;
  creatorId: string;
  decision: "approved" | "rejected";
}) {
  const sql = getDatabase();
  const [record] = await sql`
    WITH changed AS (
      UPDATE approval_records
      SET status = ${input.decision},
          decided_by = ${input.creatorId},
          decided_at = now()
      WHERE id = ${input.id}::uuid
        AND creator_id = ${input.creatorId}
        AND status = 'pending'
        AND expires_at > now()
      RETURNING *
    ),
    logged AS (
      INSERT INTO approval_audit_events
        (approval_id, creator_id, event_type, details)
      SELECT id, ${input.creatorId}, ${input.decision},
        jsonb_build_object('capability', capability, 'action', action, 'payload_hash', payload_hash)
      FROM changed
      RETURNING id
    )
    SELECT changed.* FROM changed
  `;
  return record ?? null;
}

/**
 * Call immediately before the real server-side action. The conditional UPDATE
 * binds approval to the exact capability, action and payload and consumes it once.
 */
export async function consumeApprovalForExecution(input: {
  id: string;
  creatorId: string;
  capability: ApprovalSensitiveCapability;
  action: string;
  payload: Record<string, unknown>;
}): Promise<boolean> {
  const sql = getDatabase();
  const payloadHash = hashApprovalPayload(input.payload);
  const rows = await sql`
    WITH consumed AS (
      UPDATE approval_records
      SET status = 'consumed', consumed_at = now()
      WHERE id = ${input.id}::uuid
        AND creator_id = ${input.creatorId}
        AND capability = ${input.capability}
        AND action = ${input.action}
        AND payload_hash = ${payloadHash}
        AND status = 'approved'
        AND expires_at > now()
        AND consumed_at IS NULL
      RETURNING id, creator_id, capability, action, payload_hash
    ),
    logged AS (
      INSERT INTO approval_audit_events
        (approval_id, creator_id, event_type, details)
      SELECT id, creator_id, 'consumed',
        jsonb_build_object('capability', capability, 'action', action, 'payload_hash', payload_hash)
      FROM consumed
      RETURNING id
    )
    SELECT id FROM consumed
  `;
  return rows.length === 1;
}
