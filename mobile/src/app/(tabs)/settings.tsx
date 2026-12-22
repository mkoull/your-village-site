import { RememberPlan } from "../../ui/Week";
import React, { useState } from "react";
import { Text, View, Platform, Share } from "react-native";
import { useVillage } from "../../state/VillageContext";
import { shareText } from "../../domain/model";
import { services } from "../../domain/catalog";
import { Button, Screen, Sheet, openWebsite } from "../../ui/Elements";
import { Mark } from "../../ui/Icon";
import { c, s } from "../../ui/theme";
export default function Settings() {
  const { state, clear, busy, tell, remembered } = useVillage();
  const [confirmClear, setConfirmClear] = useState(false),
    [sharing, setSharing] = useState(false),
    [shareError, setShareError] = useState(""),
    [clearError, setClearError] = useState("");
  const text = shareText(state, services);
  async function share() {
    setShareError("");
    try {
      if (Platform.OS === "web" && !navigator.share) {
        await navigator.clipboard.writeText(text);
        setShareError(
          "Copied. Paste your summary into a message when you’re ready.",
        );
        return;
      }
      if (Platform.OS === "web") await navigator.share({ text });
      else await Share.share({ title: "My village", message: text });
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      setShareError(
        "Sharing could not be opened. You can select the text below and copy it.",
      );
    }
  }
  return (
    <Screen eyebrow="MADE FOR REAL LIFE" title="Your space.">
      <View style={[s.card, { backgroundColor: c.sage }]}>
        <Mark size={44} />
        <Text role="heading" aria-level={2} style={s.h2}>
          {Platform.OS === "web"
            ? remembered
              ? "A plan to come back to."
              : "A plan for this tab."
            : "A village, just for this device."}
        </Text>
        <Text style={s.body}>
          {Platform.OS === "web"
            ? "Your choices, support roles, steps and dates stay in this browser. Your website shortlist is separate. Message drafts are never saved."
            : "Your choices, support labels and next steps are saved securely on this device. There’s no account, cloud sync or automatic sharing in this version."}
        </Text>
        <RememberPlan />
        {Platform.OS === "web" && <HomeScreenHelp />}
        {Platform.OS !== "web" && (
          <Text style={s.small}>
            Keep a copy of anything important. Changing phones won’t bring this
            village with you. On iPhone, secure storage may survive
            uninstalling; use Clear my village to remove it.
          </Text>
        )}
      </View>
      <View style={s.column}>
        <Text role="heading" aria-level={2} style={s.h2}>
          Keep someone in the loop.
        </Text>
        <Text style={s.body}>
          Share your selected kinds of support and recorded progress. Your
          existing-support labels and next steps stay private.
        </Text>
        <Button
          title="Preview what I’ll share"
          icon="share"
          secondary
          disabled={!state.village.needs.length}
          onPress={() => {
            setShareError("");
            setSharing(true);
          }}
        />
      </View>
      <View style={s.divider} />
      <Text role="heading" aria-level={2} style={s.h2}>
        About your village
      </Text>
      <Text style={s.body}>
        Support for mothers, parents and families at every stage. Explore
        independent services, bring your support together, and take the next
        step at your pace.
      </Text>
      <Text style={s.small}>
        No bookings, payments or messages are sent through this version. Prices,
        availability and arrangements are agreed directly with each service.
      </Text>
      <Button
        title="Visit the Village website"
        secondary
        icon="external"
        onPress={() => {
          void openWebsite("https://your-village-site.vercel.app/", tell);
        }}
      />
      <Button
        title="Service safety information"
        secondary
        icon="external"
        onPress={() => {
          void openWebsite("https://your-village-site.vercel.app/safety", tell);
        }}
      />
      <Text role="heading" aria-level={2} style={s.h2}>
        Your privacy
      </Text>
      <Text style={s.body}>
        This app has no advertising or analytics and uploads none of your
        village entries. Opening an external service uses that service’s website
        and privacy settings. Sharing sends only the text you approve to the app
        or person you choose.
      </Text>
      {Platform.OS !== "web" && (
        <Text style={s.small}>
          Reminders are scheduled on your phone. You can remove them in My plan
          or control permissions in your phone settings. Clearing your village
          cancels all its scheduled reminders.
        </Text>
      )}
      <Button
        title="App privacy"
        secondary
        icon="external"
        onPress={() => {
          void openWebsite(
            "https://your-village-site.vercel.app/mobile-app/privacy",
            tell,
          );
        }}
      />
      <Button
        title="Help with the app"
        secondary
        icon="external"
        onPress={() => {
          void openWebsite(
            "https://your-village-site.vercel.app/mobile-app/support",
            tell,
          );
        }}
      />
      <View style={s.divider} />
      <Button
        title="Clear my village"
        secondary
        disabled={busy}
        onPress={() => {
          setClearError("");
          setConfirmClear(true);
        }}
      />
      <Text style={[s.small, { textAlign: "center" }]}>
        Your Village · 0.1.0
      </Text>
      <Sheet
        open={sharing}
        title="Your village to share"
        onClose={() => setSharing(false)}
      >
        <Text style={s.body}>
          Only this summary is shared. Your labels and tasks stay private.
        </Text>
        <Text selectable style={[s.body, s.card, { color: c.ink }]}>
          {text}
        </Text>
        {!!shareError && (
          <Text
            accessibilityLiveRegion="polite"
            style={[
              s.body,
              { color: shareError.startsWith("Copied") ? c.forest : c.danger },
            ]}
          >
            {shareError}
          </Text>
        )}
        <Button
          title={
            Platform.OS === "web" && !navigator.share
              ? "Copy summary"
              : "Open sharing options"
          }
          icon="share"
          onPress={() => {
            void share();
          }}
        />
      </Sheet>
      <Sheet
        open={confirmClear}
        title="Start with a clear village?"
        onClose={() => {
          if (!busy) setConfirmClear(false);
        }}
      >
        <Text style={s.body}>
          {Platform.OS === "web"
            ? "This clears the current plan. If remembered, it also clears this plan from other tabs. Your website shortlist stays separate. This can’t be undone."
            : "This removes saved support, labels and steps on this device and cancels reminders. It can’t be undone."}
        </Text>
        {!!clearError && (
          <Text
            accessibilityLiveRegion="polite"
            style={[s.body, { color: c.danger }]}
          >
            {clearError}
          </Text>
        )}
        <Button
          title={busy ? "Clearing…" : "Yes, clear my village"}
          disabled={busy}
          onPress={() => {
            setClearError("");
            void clear().then((ok) => {
              if (ok) {
                setConfirmClear(false);
                tell(
                  "Your village has been cleared. You can start fresh whenever you’re ready.",
                );
              } else
                setClearError(
                  "Your village could not be fully cleared. Keep this panel open and try again.",
                );
            });
          }}
        />
        <Button
          secondary
          title="Keep my village"
          disabled={busy}
          onPress={() => setConfirmClear(false)}
        />
      </Sheet>
    </Screen>
  );
}

function HomeScreenHelp() {
  const [open, setOpen] = useState(false);
  if (
    typeof window === "undefined" ||
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone
  )
    return null;
  return (
    <>
      <Button
        title="How to add to Home Screen"
        secondary
        onPress={() => setOpen(true)}
      />
      <Sheet
        title="Keep Village handy"
        open={open}
        onClose={() => setOpen(false)}
      >
        <Text style={s.body}>
          Add a shortcut to open your planner in one tap. You’ll still need an
          internet connection.
        </Text>
        <View style={{ gap: 6 }}>
          <Text style={s.label}>iPhone · Safari</Text>
          <Text style={s.body}>
            Tap Share, then Add to Home Screen. If you see Open as Web App, turn
            it on. Tap Add.
          </Text>
        </View>
        <View style={{ gap: 6 }}>
          <Text style={s.label}>Android · Chrome</Text>
          <Text style={s.body}>
            Open the three-dot menu. Choose Install and create shortcut or Add
            to Home screen, then follow the prompts.
          </Text>
        </View>
        <View style={[s.card, { backgroundColor: c.sage }]}>
          <Text style={s.label}>Open the shortcut first</Text>
          <Text style={s.body}>
            It may open with a separate, empty plan. Your current plan stays
            here. On a private device, tick Remember my plan inside the shortcut
            to keep your new plan between visits.
          </Text>
        </View>
        <Button title="Got it" onPress={() => setOpen(false)} />
      </Sheet>
    </>
  );
}
