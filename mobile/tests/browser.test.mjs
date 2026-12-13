import assert from "node:assert/strict";
import test from "node:test";
import { encodePlan, readPlan, importChoices } from "../src/domain/browser.ts";
import { emptyState } from "../src/domain/model.ts";
import { ideas, supportRoles } from "../../content/practical-help.ts";
const slugs = Object.keys(ideas);
function sample() {
  const state = emptyState();
  state.village.needs = ["food"];
  state.village.progress = { food: "contacted" };
  state.tasks = [
    { id: "abc", category: "food", title: ideas.food.steps[1], done: true },
  ];
  state.people = [{ id: "friend", category: "food", label: supportRoles[0] }];
  return state;
}
test("tab plan survives reload without storing labels, task text or messages", () => {
  const state = sample();
  const raw = encodePlan(state);
  assert.ok(
    !raw.includes("title") &&
      !raw.includes("label") &&
      !raw.includes(ideas.food.ask),
  );
  assert.deepEqual(readPlan(raw, slugs), state);
  state.tasks[0].title = "Personal message";
  assert.throws(() => encodePlan(state));
  state.people[0].label = "Personal details";
  state.tasks = [];
  assert.throws(() => encodePlan(state));
});
test("import is additive, strips extra fields, preserves progress and is idempotent", () => {
  const saved = sample();
  const raw = JSON.stringify({
    version: 1,
    needs: ["food", "sleep", "bad"],
    stage: "test",
    timing: "soon",
    message: "test",
    progress: { food: "exploring", sleep: "in-place" },
  });
  const result = importChoices(saved, raw, slugs);
  assert.deepEqual(result.village.needs, ["food", "sleep"]);
  assert.deepEqual(result.village.progress, {
    food: "contacted",
    sleep: "in-place",
  });
  assert.equal(result.village.timing, "");
  assert.deepEqual(result.tasks, saved.tasks);
  assert.equal(JSON.stringify(result).includes("test"), false);
  assert.deepEqual(importChoices(result, raw, slugs), result);
  assert.deepEqual(importChoices(result, "invalid", slugs), result);
});
test("edited tab storage cannot introduce arbitrary titles or people", () => {
  const raw = JSON.parse(encodePlan(sample()));
  raw.tasks[0].option = 14;
  raw.tasks[0].title = "hello";
  raw.people[0].label = "hello";
  raw.people[0].role = 90;
  const result = readPlan(JSON.stringify(raw), slugs);
  assert.equal(result.tasks.length + result.people.length, 0);
});

test("the SVG dependency can compile the bundled selector parser",async()=>{
 const {compile}=await import("css-select");
 assert.equal(typeof compile("svg > path[fill]"),"function");
});
