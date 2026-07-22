import assert from "node:assert/strict";
import test from "node:test";
import { createMailchimpJsonpClient } from "../src/mailchimp-jsonp.js";

function createBrowserHarness() {
  let appendedScript;
  const timers = new Map();
  let nextTimer = 1;
  const windowRef = {
    crypto: { randomUUID: () => "fixed-id" },
    setTimeout(callback) {
      const id = nextTimer++;
      timers.set(id, callback);
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    }
  };
  const documentRef = {
    createElement() {
      return {
        remove() {
          appendedScript = undefined;
        }
      };
    },
    head: {
      appendChild(script) {
        appendedScript = script;
      }
    }
  };

  return {
    documentRef,
    windowRef,
    getScript: () => appendedScript,
    runTimeout: () => [...timers.values()][0]?.()
  };
}

test("resolves successful responses and removes global callback state", async () => {
  const harness = createBrowserHarness();
  const client = createMailchimpJsonpClient(harness);
  const request = client.subscribe({
    actionUrl: "https://example.us1.list-manage.com/subscribe/post?u=abc&id=123",
    fields: [["EMAIL", "person@acme.dev"]]
  });

  assert.match(harness.getScript().src, /c=mailchimpBusinessEmail_fixedid/);
  harness.windowRef.mailchimpBusinessEmail_fixedid({ result: "success", msg: "Thanks" });

  assert.deepEqual(await request, { success: true, message: "Thanks" });
  assert.equal(harness.getScript(), undefined);
  assert.equal(harness.windowRef.mailchimpBusinessEmail_fixedid, undefined);
});

test("rejects timed-out requests and cleans up the script", async () => {
  const harness = createBrowserHarness();
  const client = createMailchimpJsonpClient(harness);
  const request = client.subscribe({
    actionUrl: "https://example.us1.list-manage.com/subscribe/post?u=abc&id=123",
    fields: []
  });

  harness.runTimeout();

  await assert.rejects(request, /timed out/);
  assert.equal(harness.getScript(), undefined);
});
