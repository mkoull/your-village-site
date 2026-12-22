import { offerMessage } from "../src/domain/offer.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  dayKey,
  dayFrom,
  dayLabel,
  validDay,
  nextWeek,
} from "../src/domain/week.ts";
import {
  addTask,
  editTask,
  emptyState,
  finishTask,
  reconcileReminders,
  decodeState,
  nextSteps,
} from "../src/domain/model.ts";
import { encodePlan, readPlan } from "../src/domain/browser.ts";
import {
  createPlanStorage,
  planKey,
  rememberedKey,
} from "../src/domain/plan-storage.ts";
import { ideas } from "../../content/practical-help.ts";

const slugs = Object.keys(ideas);
const item = {
  id: "meal",
  title: ideas.food.steps[1],
  category: "food",
  day: "2026-12-24",
};
const plan = () => addTask(emptyState(), item, slugs);
test("a date is a local calendar day, including leap days, year boundaries and daylight savings", () => {
  assert.equal(dayKey(new Date(2026, 11, 31, 23, 30)), "2026-12-31");
  assert.equal(dayFrom("2026-12-31", 1), "2027-01-01");
  assert.equal(dayFrom("2026-10-03", 2), "2026-10-05");
  assert.equal(dayFrom("2028-02-28", 1), "2028-02-29");
  assert.equal(dayLabel("2026-12-25", "2026-12-24"), "Tomorrow");
  assert.equal(dayLabel(undefined), "Any day");
  for (const value of [
    "2026-02-29",
    "2026-13-20",
    "2026-12-0",
    "yesterday",
    0,
    null,
    {},
  ])
    assert.equal(validDay(value), false);
});
test("repeat offers the next occurrence of a weekday and never a past day", () => {
  assert.equal(nextWeek("2026-12-24", "2026-12-24"), "2026-12-31");
  assert.equal(nextWeek("2026-12-24", "2027-01-05"), "2027-01-07");
  assert.equal(nextWeek(undefined, "2026-12-31"), "2027-01-07");
});
test("scheduled steps sort by day, survive editing, completing, reopening and reminder reconciliation", () => {
  let state = addTask(
    plan(),
    { ...item, id: "soon", day: "2026-12-22" },
    slugs,
  );
  state = addTask(state, { ...item, id: "any", day: undefined }, slugs);
  assert.deepEqual(
    nextSteps(state).map((t) => t.id),
    ["soon", "meal", "any"],
  );
  const moved = editTask(
    state,
    item.id,
    item.title,
    item.category,
    slugs,
    "2026-12-25",
  );
  assert.equal(
    finishTask(finishTask(moved, item.id, true), item.id, false).tasks[0].day,
    "2026-12-25",
  );
  assert.equal(
    editTask(moved, item.id, item.title, item.category, slugs, null).tasks[0]
      .day,
    undefined,
  );
  assert.equal(
    decodeState(JSON.stringify(moved), slugs).tasks[0].day,
    "2026-12-25",
  );
  moved.tasks[0].notificationId = "old";
  moved.tasks[0].reminderAt = 123;
  assert.equal(reconcileReminders(moved, []).tasks[0].day, "2026-12-25");
  assert.throws(() =>
    addTask(state, { ...item, id: "bad", day: "bad day" }, slugs),
  );
});
test("old tab plans still open, and stored dates cannot carry text", () => {
  const state = plan();
  assert.deepEqual(readPlan(encodePlan(state), slugs), state);
  state.tasks[0].day = "a private message";
  const raw = encodePlan(state);
  assert.ok(!raw.includes("message") && !raw.includes(item.title));
  assert.equal(readPlan(raw, slugs).tasks[0].day, undefined);
  const data = JSON.parse(raw);
  data.tasks[0].day = "a private note";
  assert.equal(readPlan(JSON.stringify(data), slugs).tasks[0].day, undefined);
});
function storage() {
  const data = new Map();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  };
}
const open = (tab, device) =>
  createPlanStorage(
    () => tab,
    () => device,
    slugs,
    "import",
  );
test("a tab stays private by default and only explicit consent makes the plan available on return", () => {
  const tab = storage(),
    device = storage(),
    first = open(tab, device);
  first.read();
  first.write(plan());
  assert.equal(device.getItem(rememberedKey), null);
  assert.deepEqual(open(storage(), device).read(), emptyState());
  first.remember(true, plan());
  assert.equal(tab.getItem(planKey), null);
  const second = open(storage(), device);
  assert.deepEqual(second.read(), plan());
  assert.ok(second.isRemembered());
  first.remember(false, plan());
  assert.equal(device.getItem(rememberedKey), null);
  assert.throws(() => second.write(plan()));
  assert.deepEqual(second.read(), emptyState());
  assert.deepEqual(first.read(), plan());
});
test("clearing removes the browser plan but leaves the website alone", () => {
  const tab = storage(),
    device = storage(),
    first = open(tab, device);
  device.setItem("website", "unchanged");
  first.read();
  first.remember(true, plan());
  first.clear();
  assert.equal(device.getItem(rememberedKey), null);
  assert.equal(device.getItem("website"), "unchanged");
  assert.deepEqual(first.read(), emptyState());
});
test("ignored storage and interrupted writes cannot silently turn remembering on", () => {
  const tab = storage(),
    device = storage(),
    first = open(tab, device);
  first.read();
  first.write(plan());
  const broken = open(tab, {
    ...device,
    setItem: () => {
      throw Error("quota");
    },
  });
  broken.read();
  assert.throws(() => broken.remember(true, plan()));
  assert.equal(broken.isRemembered(), false);
  assert.deepEqual(first.read(), plan());
  const failed = open(
    {
      ...tab,
      removeItem: () => {
        throw Error("no access");
      },
    },
    device,
  );
  failed.read();
  assert.throws(() => failed.remember(true, plan()));
  assert.equal(device.getItem(rememberedKey), null);
});

test("reply preview is limited to chosen favours and never includes private plan text", () => {
  assert.equal(offerMessage([]), "");
  const reply = offerMessage(["food", "counselling", "private note", "food"]);
  assert.match(reply, /extra portion/);
  assert.match(reply, /ten-minute call/);
  assert.doesNotMatch(
    reply,
    /private|counselling|mental health|appointment|washing/,
  );
});
test("finishing a task early never suggests repeating on its original day", () => {
  assert.equal(nextWeek("2026-12-25", "2026-12-22"), "2027-01-01");
});

test("opting in elsewhere cannot overwrite, expose or delete a separate tab plan", () => {
  const tab = storage(),
    device = storage();
  const first = open(tab, device);
  first.read();
  first.write(plan());
  const other = open(storage(), device);
  other.read();
  const shared = finishTask(plan(), "meal", true);
  other.remember(true, shared);
  assert.deepEqual(first.read(), plan());
  assert.equal(first.isRemembered(), false);
  assert.throws(() => first.remember(true, plan()));
  first.clear();
  assert.equal(tab.getItem(planKey), null);
  assert.deepEqual(other.read(), shared);
});
test("a broken remembered copy can be explicitly cleared without touching a private tab", () => {
  const device = storage();
  device.setItem(rememberedKey, "broken");
  const first = open(storage(), device);
  assert.throws(() => first.read());
  first.clear();
  assert.equal(device.getItem(rememberedKey), null);
});
test("a reply includes at most three actions in one short editable question", () => {
  const reply = offerMessage(["food", "cleaning", "sleep", "community"]);
  assert.match(reply, /dinner, come over.* or give me a hand/);
  assert.doesNotMatch(reply, /walk/);
  assert.doesNotMatch(offerMessage(["food"]), / or /);
  assert.ok(reply.length < 240);
});
