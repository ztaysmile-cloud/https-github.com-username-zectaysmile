import { NextResponse } from "next/server";
import { getCreatorPrincipal } from "@/auth/session";
import { decideApproval } from "@/authorization/approval-store";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const principal = await getCreatorPrincipal();
  if (!principal) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const decision = body && typeof body === "object"
      ? (body as Record<string, unknown>).decision
      : undefined;
    if (!/^[0-9a-f-]{36}$/i.test(id) || (decision !== "approved" && decision !== "rejected")) {
      return NextResponse.json({ error: "invalid_request" }, { status: 400 });
    }

    const approval = await decideApproval({
      id,
      creatorId: principal.creatorId,
      decision,
    });
    if (!approval) {
      return NextResponse.json({ error: "approval_not_pending_or_expired" }, { status: 409 });
    }
    return NextResponse.json({ approval });
  } catch (error) {
    if (error instanceof Error && error.message === "DATABASE_NOT_CONFIGURED") {
      return NextResponse.json({ error: "approval_store_unavailable" }, { status: 503 });
    }
    return NextResponse.json({ error: "approval_store_error" }, { status: 503 });
  }
}
