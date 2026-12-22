import { decodeState, type MobileVillage } from "./model.ts";
import { encodePlan, importChoices, readPlan } from "./browser.ts";
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export const planKey = "village-planner-v1";
export const rememberedKey = "village-planner-remembered-v1";

// The planner has a separate opt-in and storage key from the website shortlist.
// Keep one authoritative copy. A stale tab must never recreate a removed device copy.
export function createPlanStorage(
  session: () => Store,
  local: () => Store,
  slugs: string[],
  importKey: string,
) {
  let remembered = false;
  let last: string | null = null;
  function readLocal() {
    try {
      return local().getItem(rememberedKey);
    } catch {
      return null;
    }
  }
  function read() {
    const device = readLocal();
    let raw = null,
      incoming = null;
    try {
      raw = session().getItem(planKey);
      incoming = session().getItem(importKey);
    } catch {
      /* In private browsing the planner can still be used in memory. */
    }
    // A different tab may have opted in while this tab had its own private plan.
    // Never replace that work, or import it into the shared copy implicitly.
    remembered = raw === null && device !== null;
    last = remembered ? device : null;
    const saved = readPlan(raw ?? device, slugs);
    const plan = importChoices(saved, incoming, slugs);
    if (incoming) {
      write(plan);
      session().removeItem(importKey);
    }
    return plan;
  }
  function write(state: MobileVillage) {
    const raw = encodePlan(state);
    if (remembered) {
      if (local().getItem(rememberedKey) !== last)
        throw new Error(
          "The saved plan has changed. Reopen it before editing.",
        );
      local().setItem(rememberedKey, raw);
      last = raw;
    } else session().setItem(planKey, raw);
  }
  function remember(enabled: boolean, state: MobileVillage) {
    if (enabled === remembered) return;
    const raw = encodePlan(state);
    if (local().getItem(rememberedKey) !== last)
      throw new Error("The saved plan changed in another tab.");
    if (enabled) {
      local().setItem(rememberedKey, raw);
      try {
        session().removeItem(planKey);
      } catch (error) {
        local().removeItem(rememberedKey);
        throw error;
      }
      last = raw;
    } else {
      session().setItem(planKey, raw);
      local().removeItem(rememberedKey);
      last = null;
    }
    remembered = enabled;
  }
  function clear() {
    session().removeItem(importKey);
    session().removeItem(planKey);
    if (remembered) {
      if (local().getItem(rememberedKey) !== last)
        throw new Error("The saved plan changed in another tab.");
      local().removeItem(rememberedKey);
    }
    last = null;
    remembered = false;
  }
  return {
    read,
    write,
    remember,
    clear,
    isRemembered: () => remembered,
    updateRaw: (raw: string) => write(decodeState(raw, slugs)),
  };
}
