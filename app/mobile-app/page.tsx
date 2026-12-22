import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container";
import PlannerLink from "@/components/village/PlannerLink";
import VillageMark from "@/components/ui/VillageMark";
import VillageScene from "@/components/village/VillageScene";

export const metadata: Metadata = {
  title: "Your family planner",
  description:
    "A free family planner for your browser. Choose support, make a plan for this week and ask someone you know for help.",
};

const features = [
  [
    "Find your kind of help",
    "Explore practical support, specialists and community. Save what feels useful without losing your place.",
  ],
  [
    "Remember who can help",
    "Keep a note of who can help with what. Adding someone to your plan won’t contact them.",
  ],
  [
    "Plan a week that works for you",
    "Pick a day, move a step or repeat something that worked. If a friend offers help, give them a few ways to pitch in with one editable text.",
  ],
] as const;

export default function MobileAppPage() {
  return (
    <article className="mobile-intro">
      <Container>
        <div className="mobile-intro-hero">
          <div className="mobile-intro-copy">
            <p className="mobile-release-label">
              <span aria-hidden="true" />
              Family planner · Free to use
            </p>
            <h1>
              A plan for <br />
              <em>this week.</em>
            </h1>
            <p className="mobile-intro-lead">
              Choose what would help and turn it into a short list for the week.
              Find a service, draft a message or pick one thing to do today.
            </p>
            <p className="mobile-intro-status">
              Choose a circle to save support, then copy your choices into the
              planner. Your plan and website shortlist stay separate.
            </p>
            <div className="mobile-intro-actions">
              <PlannerLink />
              <Link href="#inside-the-app" className="mobile-text-link">
                See what’s inside
              </Link>
            </div>
            <p className="mobile-intro-note">
              No account needed. For a Home Screen shortcut, open the planner
              and go to Settings.
            </p>
          </div>
          <div className="planner-scene">
            <VillageScene planner />
          </div>
        </div>
        <section
          id="inside-the-app"
          className="mobile-feature-section"
          aria-labelledby="mobile-features-heading"
        >
          <p className="mobile-product-eyebrow">INSIDE THE PLANNER</p>
          <h2 id="mobile-features-heading">What you can do here</h2>
          <div className="mobile-feature-grid">
            {features.map(([title, body], index) => (
              <div className="mobile-feature" key={title}>
                <span className="mobile-feature-number" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </section>
        <section
          className="mobile-privacy-card"
          aria-labelledby="mobile-privacy-heading"
        >
          <VillageMark className="mobile-privacy-mark" />
          <div>
            <p className="mobile-product-eyebrow">A SPACE OF YOUR OWN</p>
            <h2 id="mobile-privacy-heading">Your village stays with you.</h2>
            <p>
              Your plan stays in this tab by default. On a private device,
              choose Remember my plan in Settings to come back later. Anyone
              using this browser could see a remembered plan. You can turn it
              off or clear your plan at any time.
            </p>
            <p className="mobile-intro-note">
              App Store and Google Play releases are in development. Services
              handle their own enquiries, bookings and payments.
            </p>
            <div className="mobile-intro-actions">
              <Link href="/mobile-app/privacy" className="mobile-text-link">
                App privacy <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/mobile-app/support" className="mobile-text-link">
                App help <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </article>
  );
}
