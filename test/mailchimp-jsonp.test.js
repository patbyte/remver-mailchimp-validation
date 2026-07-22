import assert from "node:assert/strict";
import test from "node:test";
import { createMailchimpJsonpUrl, stripMarkup } from "../src/mailchimp-jsonp.js";

test("builds a Mailchimp JSONP URL without losing existing query parameters", () => {
  const result = new URL(
    createMailchimpJsonpUrl(
      "https://example.us1.list-manage.com/subscribe/post?u=abc&id=123",
      [["EMAIL", "person@acme.dev"]],
      "callback_123"
    )
  );

  assert.equal(result.pathname, "/subscribe/post-json");
  assert.equal(result.searchParams.get("u"), "abc");
  assert.equal(result.searchParams.get("id"), "123");
  assert.equal(result.searchParams.get("EMAIL"), "person@acme.dev");
  assert.equal(result.searchParams.get("c"), "callback_123");
});

test("rejects non-HTTPS subscription endpoints", () => {
  assert.throws(
    () => createMailchimpJsonpUrl("http://example.com/post", [], "callback"),
    /HTTPS action URL/
  );
});

test("converts provider HTML messages into plain text", () => {
  assert.equal(
    stripMarkup("0 - <strong>person@example.com</strong> is already subscribed.<br>Try another."),
    "0 - person@example.com is already subscribed. Try another."
  );
});
