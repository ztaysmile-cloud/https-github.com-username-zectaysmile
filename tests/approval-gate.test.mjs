import test from "node:test";
import assert from "node:assert/strict";
import {
  requiresApproval,
  assertApprovalGateReady,
  ApprovalGateUnavailableError,
} from "../src/authorization/approval-gate.ts";

test("marks publishing, wallet, paid provider and system changes as approval-sensitive", () => {
  for (const capability of [
    "provider:paid-execution",
    "content:publish",
    "wallet:transact",
    "system:configure",
  ]) {
    assert.equal(requiresApproval(capability), true);
    assert.throws(
      () => assertApprovalGateReady(capability),
      ApprovalGateUnavailableError,
    );
  }
});

test("allows non-sensitive read and preview operations through the policy gate", () => {
  for (const capability of ["creator:read", "agents:read", "data:read", "video:preview"]) {
    assert.equal(requiresApproval(capability), false);
    assert.doesNotThrow(() => assertApprovalGateReady(capability));
  }
});
