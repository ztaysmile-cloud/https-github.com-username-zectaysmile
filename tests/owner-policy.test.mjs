import test from "node:test";
import assert from "node:assert/strict";
import { isConfiguredOwner } from "../src/auth/owner-policy.ts";

const validOwner = {
  provider: "google",
  subject: "google-subject-123",
  emailVerified: true,
  configuredOwnerSubject: "google-subject-123",
  mfaPolicyConfirmed: true,
  creatorId: "ZSAI-000001-01",
};

test("allows only the configured, verified owner with MFA policy confirmed", () => {
  assert.equal(isConfiguredOwner(validOwner), true);
});

test("denies an arbitrary Google account", () => {
  assert.equal(isConfiguredOwner({ ...validOwner, subject: "someone-else" }), false);
});

test("denies unverified email", () => {
  assert.equal(isConfiguredOwner({ ...validOwner, emailVerified: false }), false);
});

test("denies when MFA policy has not been confirmed", () => {
  assert.equal(isConfiguredOwner({ ...validOwner, mfaPolicyConfirmed: false }), false);
});

test("denies when owner subject or Creator ID is not configured", () => {
  assert.equal(isConfiguredOwner({ ...validOwner, configuredOwnerSubject: "" }), false);
  assert.equal(isConfiguredOwner({ ...validOwner, creatorId: "" }), false);
});

test("denies non-Google identity providers", () => {
  assert.equal(isConfiguredOwner({ ...validOwner, provider: "github" }), false);
});
