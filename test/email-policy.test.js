import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_FREE_EMAIL_DOMAINS,
  getEmailDomain,
  validateBusinessEmail
} from "../src/email-policy.js";

test("normalizes a valid email domain", () => {
  assert.equal(getEmailDomain("  Ada@Example.COM "), "example.com");
});

test("rejects malformed and non-string email values", () => {
  assert.equal(getEmailDomain("not-an-email"), null);
  assert.equal(getEmailDomain(null), null);
  assert.equal(validateBusinessEmail("missing@domain").code, "INVALID_EMAIL");
});

test("rejects free email domains without mutating the shared defaults", () => {
  const before = [...DEFAULT_FREE_EMAIL_DOMAINS];
  const result = validateBusinessEmail("person@GMAIL.com");

  assert.deepEqual(result, {
    valid: false,
    code: "FREE_EMAIL_DOMAIN",
    message: "Use your business email address instead of a free email provider.",
    domain: "gmail.com"
  });
  assert.deepEqual(DEFAULT_FREE_EMAIL_DOMAINS, before);
});

test("accepts business domains", () => {
  assert.deepEqual(validateBusinessEmail("pat@acme.dev"), {
    valid: true,
    code: "VALID",
    message: "Email address accepted.",
    domain: "acme.dev"
  });
});

test("supports an explicit policy without changing the default list", () => {
  const result = validateBusinessEmail("person@example.com", {
    blockedDomains: ["example.com"]
  });

  assert.equal(result.code, "FREE_EMAIL_DOMAIN");
  assert.equal(validateBusinessEmail("person@example.com").valid, true);
});
