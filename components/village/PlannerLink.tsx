"use client";
import { useState } from "react";
import { useVillage } from "./VillageProvider";
import { deviceVillage, PLANNER_IMPORT } from "@/lib/village";

export default function PlannerLink() {
  const { draft, ready } = useVillage();
  const copy = ready && draft.needs.length > 0;
  const [error, setError] = useState(false);
  return (
    <div className="planner-entry">
      <button
        type="button"
        className="family-button"
        disabled={!ready}
        onClick={() => {
          try {
            if (copy)
              sessionStorage.setItem(
                PLANNER_IMPORT,
                JSON.stringify(deviceVillage(draft)),
              );
            else sessionStorage.removeItem(PLANNER_IMPORT);
          } catch {
            setError(true);
            return;
          }
          window.location.assign("/planner");
        }}
      >
        {copy ? "Copy choices to my plan" : "Open the planner"}{" "}
        <span aria-hidden="true">→</span>
      </button>
      {error && (
        <p role="alert">
          Your browser has blocked storage.{" "}
          <a href="/planner" className="underline">
            Explore without saving
          </a>
        </p>
      )}
    </div>
  );
}
