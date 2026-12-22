import test from "node:test";
import assert from "node:assert/strict";
import { services } from "../content/services.ts";
import { existingSupport } from "../content/existing-support.ts";
import { ideas, matchesSupport } from "../content/practical-help.ts";

test("each light has a distinct ask, short steps and independent routes", () => {
  assert.deepEqual(
    Object.keys(ideas).sort(),
    services.map((s) => s.slug).sort(),
  );
  assert.equal(
    new Set(Object.values(ideas).map((i) => i.ask)).size,
    services.length,
  );
  for (const { slug } of services) {
    const providers = existingSupport.filter((p) => p.serviceSlug === slug);
    assert.ok(
      new Set(providers.map((p) => new URL(p.href).hostname)).size >= 2,
    );
    for (const provider of providers)
      assert.match(provider.href, /^https:\/\//);
    const { steps, ask, prompt, summary, request } = ideas[slug];
    for (const label of [prompt, summary, request])
      assert.ok(label.length > 0 && label.length <= 50);
    assert.ok(
      matchesSupport(
        services.find((s) => s.slug === slug),
        prompt,
        existingSupport,
      ),
    );
    assert.ok(ask.length > 30 && ask.length <= 600);
    assert.equal(new Set(steps).size, 3);
    assert.ok(steps.every((t) => t.length && t.length <= 96));
  }
});
test("a parent can use everyday words, needs or service names", () => {
  for (const [term, slug] of [
    ["I'm exhausted", "sleep"],
    ["I need help with laundry", "cleaning"],
    ["dinner tonight", "food"],
    ["  beyond   BLUE ", "counselling"],
    ["mums group near me", "community"],
    ["baby feeding", "lactation"],
    ["babysitter", "postpartum-carers"],
    ["life admin", "life-admin"],
    ["help around the house", "cleaning"],
    ["some adult company", "community"],
  ]) {
    assert.ok(
      services.some(
        (s) => s.slug === slug && matchesSupport(s, term, existingSupport),
      ),
      term,
    );
  }
  assert.equal(
    services.filter((s) => matchesSupport(s, "laundry", existingSupport))
      .length,
    1,
  );
  assert.equal(
    services.filter((s) => matchesSupport(s, "  ", existingSupport)).length,
    8,
  );
  assert.equal(
    services.filter((s) => matchesSupport(s, "qwerty", existingSupport)).length,
    0,
  );
});
