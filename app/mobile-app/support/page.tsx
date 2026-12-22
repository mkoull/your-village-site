import type { Metadata } from "next";
import InfoPage from "@/components/layout/InfoPage";

export const metadata: Metadata = {
  title: "Help with the mobile app",
  description:
    "Help with your saved village, next steps, reminders, sharing and privacy in the first Village phone app.",
};

export default function AppSupportPage() {
  return (
    <InfoPage
      eyebrow="Mobile app help"
      headline="A little help, right here."
      intro="The first phone app is in development. These answers explain its current experience, including what is different in a browser planner."
      sections={[
        [
          "Getting the app",
          "Open the planner on your phone or computer. In the planner, choose Settings, then How to add to Home Screen. The shortcut may open with its own storage. Open it before you start your plan and choose Remember my plan there if the device is private. You’ll need an internet connection. App Store and Google Play releases are still in development.",
        ],
        [
          "Finding and saving support",
          "Explore lets you browse or search the kinds of help available. Add to my village saves your choice where you are. In My village, tap a light to save or remove support. Open a saved card to read more. Each service link opens the independent service so you can check coverage, suitability, prices and availability directly. Saving never sends an enquiry or books anything.",
        ],
        [
          "Next steps and reminders",
          "In My plan, choose a day or keep a step open. Choose Change day to move it. To repeat a completed step, open Done and choose Plan again. Choosing a date does not set a reminder. Remind me asks your phone to schedule a nudge. If reminders are disabled, check Village’s notification permission and your phone’s Focus or Do Not Disturb settings. The browser planner cannot send phone reminders. Completing or removing a step cancels its reminder; Undo restores a removed step without a reminder, so choose a new time if needed.",
        ],
        [
          "Where your village is saved",
          "The native app saves on that device. It does not sync with this website or another phone. The browser planner keeps preset choices and steps in this tab through a refresh. Closing the tab may clear them. To return on a private device, tick Remember my plan in Settings. Untick it to remove the browser copy. Copy choices adds your website selections once and preserves existing planner progress. If a save fails, keep the app open and use Retry; unsaved changes may disappear when you close it. If a saved copy cannot open, unlock the phone and try again before choosing Start fresh, which removes that copy.",
        ],
        [
          "Sharing and clearing",
          "Settings → Preview what I’ll share shows the exact text before you choose a recipient. Personal support labels and next-step titles are not included. Settings → Clear my village removes app entries and cancels reminders, with a confirmation first. This is permanent and cannot recall copies you already shared. On iPhone, use this control before uninstalling if you want secure saved entries removed.",
        ],
        [
          "A service, an app question, or urgent help",
          "For availability, bookings, cancellations or prices, contact the independent service directly. For a Village app question, the website contact page shows whether enquiries are currently open. If you report a problem, include your app version, phone model and what you were trying to do, without personal or health details. Village does not monitor emergencies or provide clinical care; use local emergency or crisis support when needed.",
        ],
      ]}
      sectionLinks={[
        { label: "Open the planner", href: "/planner" },
        { label: "Explore services", href: "/services" },
        null,
        { label: "App privacy", href: "/mobile-app/privacy" },
        null,
        { label: "Contact options", href: "/contact" },
      ]}
    />
  );
}
