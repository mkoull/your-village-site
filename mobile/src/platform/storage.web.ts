import { PLANNER_IMPORT } from "../../../lib/village";
import { slugs } from "../domain/catalog";
import { createPlanStorage, rememberedKey } from "../domain/plan-storage";
import type { MobileVillage } from "../domain/model";
const plans = createPlanStorage(
  () => sessionStorage,
  () => localStorage,
  slugs,
  PLANNER_IMPORT,
);
export const persistence = {
  async read() {
    return JSON.stringify(plans.read());
  },
  async write(raw: string) {
    plans.updateRaw(raw);
  },
  async clear() {
    plans.clear();
  },
};
export const browserPlan = {
  isRemembered: plans.isRemembered,
  remember: (enabled: boolean, state: MobileVillage) =>
    plans.remember(enabled, state),
  subscribe: (refresh: () => void) => {
    function sync(e: StorageEvent) {
      if (
        plans.isRemembered() &&
        (e.key === rememberedKey || e.key === null) &&
        e.storageArea === window.localStorage
      )
        refresh();
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  },
};
