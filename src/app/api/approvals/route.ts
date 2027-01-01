import { NextResponse } from "next/server";
import { getCreatorPrincipal } from "@/auth/session";
import {
  createApprovalRequest,
  isApprovalSensitiveCapability,
  listApprovalRequests,
} from "@/authorization/approval-store";

export const runtime = "nodejs";

export async function GET() {
  const principal = await getCreatorPrincipal();
  if (!principal) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  try {
    const approvals = await listApprovalRequests(principal.creatorId);
    return NextResponse.json({ approvals });
  } catch (error) {
    if (error instanceof Error && error.message === "DATABASE_NOT_CONFIGURED") {
      return NextResponse.json({ error: "approval_store_unavailable" }, { status: 503 });
    }
    return NextResponse.json({ error: "approval_store_error" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const principal = await getCreatorPrincipal();
  if (!principal) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "invalid_request" }, { status: 400 });
    }
    const input = body as Record<string, unknown>;
    if (
      !isApprovalSensitiveCapability(input.capability) ||
      typeof input.action !== "string" ||
      input.action.length < 1 ||
      input.action.length > 120 ||
      !input.payload ||
      typeof input.payload !== "object" ||
      Array.isArray(input.payload)
    ) {
      return NextResponse.json({ error: "invalid_request" }, { status: 400 });
    }

    const approval = await createApprovalRequest({
      creatorId: principal.creatorId,
      capability: input.capability,
      action: input.action,
      payload: input.payload as Record<string, unknown>,
    });
    return NextResponse.json({ approval }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "DATABASE_NOT_CONFIGURED") {
      return NextResponse.json({ error: "approval_store_unavailable" }, { status: 503 });
    }
    return NextResponse.json({ error: "approval_store_error" }, { status: 503 });
  }
}
