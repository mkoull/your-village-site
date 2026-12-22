import React, { useState, useEffect } from "react";
import {
  AppState,
  Platform,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { asDate, dayFrom, dayKey, dayLabel } from "../domain/week";
import { useVillage } from "../state/VillageContext";
import { c, f, s } from "./theme";
import { Icon } from "./Icon";

export function useToday() {
  const [today, setToday] = useState(dayKey);
  useEffect(() => {
    const refresh = () => setToday(dayKey());
    const timer = setInterval(refresh, 60000);
    const listener = AppState.addEventListener("change", (status) => {
      if (status === "active") refresh();
    });
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  return today;
}

export function Week({
  today,
  day,
  choose,
  picker = false,
}: {
  today: string;
  day?: string;
  choose: (day?: string) => void;
  picker?: boolean;
}) {
  const { state } = useVillage();
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 390 || fontScale > 1.1;
  const [nextPage, setFollowing] = useState(
    () => !!day && day > dayFrom(today, 6),
  );
  const following = !picker && day ? day > dayFrom(today, 6) : nextPage;
  const offset = following ? 7 : 0;
  const days = Array.from({ length: 7 }, (_, i) => dayFrom(today, i + offset));
  const first = asDate(days[0]).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
  });
  const last = asDate(days[6]).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
  });
  return (
    <View style={{ gap: 10 }}>
      <View style={[s.between, { flexWrap: "wrap", gap: 3 }]}>
        <Text style={s.label}>{first + " – " + last}</Text>
        <Pressable
          accessibilityRole="button"
          style={{ minHeight: 44, justifyContent: "center" }}
          onPress={() => {
            setFollowing(!following);
            if (!picker) choose();
          }}
        >
          <Text style={s.link}>{following ? "This week" : "Next week"}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setFollowing(false);
            choose();
          }}
          style={{ minHeight: 44, justifyContent: "center" }}
        >
          <Text style={[day ? s.link : s.small, { color: c.forest }]}>
            {picker ? "Any day" : "All days"}
          </Text>
        </Pressable>
      </View>
      <View
        style={{ flexDirection: "row", gap: compact ? 3 : 6, flexWrap: "wrap" }}
      >
        {days.map((value) => {
          const date = asDate(value);
          const selected = day === value;
          const steps = state.tasks.filter(
            (t) => !t.done && t.day === value,
          ).length;
          const color = selected ? c.cream : c.forest;
          return (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              aria-pressed={selected}
              accessibilityLabel={`${dayLabel(value, today)} · ${steps} ${steps === 1 ? "step" : "steps"}`}
              onPress={() => choose(selected ? undefined : value)}
              style={({ pressed }) => ({
                flexGrow: 1,
                flexBasis: fontScale > 1.15 ? "21%" : 0,
                minWidth: compact ? 29 : 37,
                minHeight: 66,
                paddingVertical: 7,
                borderRadius: 18,
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                opacity: pressed ? 0.7 : 1,
                backgroundColor: selected
                  ? c.forest
                  : value === today
                    ? "#F2E5C4"
                    : c.cream,
                borderWidth: 1,
                borderColor: selected
                  ? c.forest
                  : value === today
                    ? "#E5CE96"
                    : c.line,
              })}
            >
              <Text
                style={{
                  fontFamily: f.medium,
                  fontSize: compact ? 10 : 11,
                  color,
                }}
              >
                {date.toLocaleDateString("en-AU", {
                  weekday: compact ? "narrow" : "short",
                })}
              </Text>
              <Text
                style={{
                  fontFamily: f.heading,
                  fontSize: 21,
                  lineHeight: 23,
                  color,
                }}
              >
                {date.getDate()}
              </Text>
              <View
                style={{
                  height: 5,
                  width: 5,
                  borderRadius: 3,
                  backgroundColor: steps
                    ? selected
                      ? c.gold
                      : c.forest
                    : "transparent",
                }}
              />
            </Pressable>
          );
        })}
      </View>
      <Text style={s.small}>
        {day
          ? dayLabel(day, today) +
            (picker
              ? " · no reminder is set by choosing a day"
              : " · tap again to show all days")
          : picker
            ? "You can leave the day open."
            : following
              ? "A dot means you have a step planned."
              : "Choose a day or leave it open. Dots show planned steps."}
      </Text>
    </View>
  );
}

export function RememberPlan() {
  const { remembered, rememberPlan } = useVillage();
  const [error, setError] = useState("");
  if (Platform.OS !== "web") return null;
  return (
    <View style={{ gap: 5 }}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: remembered }}
        aria-checked={remembered}
        accessibilityLabel="Remember my plan in this browser"
        style={[s.row, { minHeight: 44 }]}
        onPress={() =>
          setError(
            rememberPlan(!remembered)
              ? ""
              : "Couldn’t change this setting. Check whether another tab has a remembered plan or your browser blocks saving.",
          )
        }
      >
        <View
          style={{
            width: 24,
            height: 24,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: c.forest,
            backgroundColor: remembered ? c.forest : c.cream,
            borderRadius: 7,
          }}
        >
          {remembered && <Icon name="check" color={c.cream} size={17} />}
        </View>
        <Text style={[s.label, { flex: 1 }]}>
          Remember my plan in this browser
        </Text>
      </Pressable>
      <Text style={s.small}>
        {remembered
          ? "This browser keeps your plan between visits. Anyone using it can see your plan. Untick to keep it in this tab only."
          : "Closing this tab can clear your plan. Only tick this on a private device. Anyone using this browser could see your choices, roles and steps."}
      </Text>
      {!!error && (
        <Text
          style={[s.body, { color: c.danger }]}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      )}
    </View>
  );
}
