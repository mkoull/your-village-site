"use client";

import Link from "next/link";
import { useVillage } from "@/components/village/VillageProvider";

export default function HeroActions() {
  const { draft, ready } = useVillage();
  const count = ready ? draft.needs.length : 0;
  return (
    <div className="hero-reveal hero-reveal-4">
      <div className="hero-primary-actions">
        <a className="family-button" href="#explore-support">
          Find services <span aria-hidden="true">↓</span>
        </a>
        <a className="hero-browse-link" href="#ask">
          Ask a friend
        </a>
      </div>
      <p className="hero-action-note">
        {count ? (
          <>
            <Link href="/my-village">My village · {count} saved</Link>
            <Link href="/mobile-app">Plan my week →</Link>
          </>
        ) : (
          "Free to use. No account needed."
        )}
      </p>
    </div>
  );
}
