import type { Metadata } from "next";
import InfoPage from "@/components/layout/InfoPage";
export const metadata: Metadata = {
  title: "How Village works",
  description:
    "Start with one thing that would make life easier. Your village can grow from there.",
};
const content = {
  eyebrow: "How Village works",
  headline: "From a little help to your own village.",
  intro:
    "Choose what would help, explore real services, and keep track as you bring support into your life.",
  sections: [
    [
      "01 · Choose your support",
      "Open Build my village and choose one or more kinds of help. Each choice lights up your village. If you prefer to read first, explore the service pages and use Add to my village as you go. Both routes save to the same place.",
    ],
    [
      "02 · Explore services and make contact",
      "My village brings together service links for your choices. Open a service’s website in a new tab to check what it offers, availability and costs, and make contact directly. Prefer to ask someone you know? Open the message draft, make it your own and copy it into your chat. Saving never sends an enquiry or makes a booking.",
    ],
    [
      "03 · Keep track at your pace",
      "Use My progress to record whether you’re still exploring, have made contact, or have support in place. These are your own updates. Choose Remember my village on this device to come back after closing the tab. You can also share, copy, download or print a version to keep. Without that option, choices stay in the current browser tab only.",
    ],
    [
      "04 · Make a plan for this week",
      "In My village, choose Copy choices to my plan. The planner adds your choices to any you already have there. Pick a day, tick off a step, or repeat one that worked. Your plan is separate from your website shortlist. Closing the tab can clear it unless you choose Remember my plan on a private device.",
    ],
  ],
};
export default function Page() {
  return (
    <InfoPage
      {...content}
      sections={content.sections as [string, string][]}
      sectionLinks={[
        { label: "Choose my support", href: "/get-started" },
        { label: "Explore services", href: "/services" },
        { label: "Open my village", href: "/my-village" },
        { label: "Try the planner", href: "/mobile-app" },
      ]}
    />
  );
}
