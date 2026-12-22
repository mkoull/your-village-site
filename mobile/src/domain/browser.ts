import { validDay } from "./week.ts";
import { deviceVillage, readDeviceVillage } from "../../../lib/village.ts";
import { ideas, supportRoles } from "../../../content/practical-help.ts";
import { decodeState, emptyState, type MobileVillage } from "./model.ts";

// Only predefined choices can go into a browser tab. Messages never enter this model.
export function encodePlan(state: MobileVillage) {
  const tasks = state.tasks.map(({ id, category, title, done, day }) => {
    const option = ideas[category]?.steps.indexOf(title) ?? -1;
    if (option < 0) throw new Error("Choose one of the suggested steps.");
    return { id, category, option, done, ...(validDay(day) ? { day } : {}) };
  });
  const people = state.people.map(({ id, category, label }) => {
    const role = supportRoles.indexOf(label);
    if (role < 0) throw new Error("Choose a support label.");
    return { id, category, role };
  });
  return JSON.stringify({
    version: 1,
    village: deviceVillage(state.village),
    tasks,
    people,
  });
}
export function readPlan(raw: string | null, slugs: string[]) {
  if (!raw) return emptyState();
  if (raw.length > 16000) throw new Error("Plan too large.");
  const data = JSON.parse(raw);
  const tasks = data.tasks.map(
    (item: {
      category: string;
      option: number;
      id: string;
      done: boolean;
      day?: string;
    }) => ({
      id: item.id,
      category: item.category,
      done: item.done,
      day: item.day,
      title:
        slugs.includes(item.category) && Number.isInteger(item.option)
          ? ideas[item.category].steps[item.option]
          : "",
    }),
  );
  const people = data.people.map(
    (item: { category: string; role: number; id: string }) => ({
      id: item.id,
      category: item.category,
      label: Number.isInteger(item.role) ? supportRoles[item.role] : "",
    }),
  );
  return decodeState(JSON.stringify({ ...data, tasks, people }), slugs);
}
export function importChoices(
  plan: MobileVillage,
  raw: string | null,
  slugs: string[],
) {
  const incoming = readDeviceVillage(raw, slugs);
  if (!incoming?.needs.length) return plan;
  const previous = plan.village;
  return {
    ...plan,
    village: {
      ...previous,
      needs: [...new Set([...previous.needs, ...incoming.needs])],
      progress: { ...incoming.progress, ...previous.progress },
    },
  };
}
