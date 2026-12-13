import { PLANNER_IMPORT } from "../../../lib/village";
import { slugs } from "../domain/catalog";
import { encodePlan, readPlan, importChoices } from "../domain/browser";
import { decodeState } from "../domain/model";

const key = "village-planner-v1";
export const persistence = {
  async read() {
    let raw = null,
      incoming = null;
    try {
      raw = sessionStorage.getItem(key);
      incoming = sessionStorage.getItem(PLANNER_IMPORT);
    } catch {
      return null;
    }
    const saved = readPlan(raw, slugs);
    const withChoices = importChoices(saved, incoming, slugs);
    if (incoming) {
      sessionStorage.setItem(key, encodePlan(withChoices));
      sessionStorage.removeItem(PLANNER_IMPORT);
    }
    return JSON.stringify(withChoices);
  },
  async write(raw: string) {
    try {
      sessionStorage.setItem(key, encodePlan(decodeState(raw, slugs)));
    } catch {
      throw new Error(
        "This tab couldn’t keep your plan. Check browser storage.",
      );
    }
  },
  async clear() {
    sessionStorage.removeItem(PLANNER_IMPORT);
    sessionStorage.removeItem(key);
  },
};
