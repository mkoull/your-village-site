import test from "node:test";
import assert from "node:assert/strict";
import { submitLead } from "../lib/leads.ts";
import { handleLead } from "../lib/lead-handler.ts";

const email = "test@example.invalid";
const endpoint = "https://processor.example.invalid/leads";
for (const [name, type, fields] of [
  ["homepage", "waitlist", { email }],
  ["updates", "waitlist", { email, suburb: "Sample" }],
  ["contact", "contact", { name: "Test", email, message: "Synthetic" }],
  ["saved village", "assessment", { name: "Test", email, needs: ["food"], plan: ["Meals"] }],
]) {
  test(name + " validates, retains failures and confirms only accepted submissions", async (t) => {
    let accepted = false;
    let attempts = 0;
    t.mock.method(globalThis, "fetch", async (url, options) => {
      if (url === "/api/leads") {
        return handleLead(new Request("https://village.test/api/leads", options), endpoint);
      }
      assert.equal(url, endpoint);
      const payload = JSON.parse(options.body);
      assert.equal(payload.type, type);
      assert.equal(payload.email, email);
      attempts++;
      return new Response(null, { status: accepted ? 204 : 500 });
    });
    assert.equal((await submitLead(type, { ...fields, email: "bad" })).delivered, false);
    assert.equal(attempts, 0);
    assert.equal((await submitLead(type, fields)).delivered, false);
    accepted = true;
    assert.equal((await submitLead(type, fields)).delivered, true);
    assert.equal(attempts, 2);
  });
}
