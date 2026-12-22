import { dayLabel } from "../domain/week";
import { useToday } from "./Week";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { useVillage, taskDate } from "../state/VillageContext";
import { nextSteps } from "../domain/model";
import { serviceFor, ideas } from "../domain/catalog";
import { Button } from "./Elements";
import { AskSomeone } from "./AskSomeone";
import { Icon } from "./Icon";
import { c, s } from "./theme";

export function NextStepCard() {
  const { state, complete, busy } = useVillage();
  const today = useToday();
  const pending = nextSteps(state);
  const next = pending.find((step) => step.day === today) ?? pending[0];
  const finished = state.tasks.filter((task) => task.done).length;
  if (!next)
    return (
      <View style={[s.card, { backgroundColor: c.sage }]}>
        <Text style={s.h3}>You’re all caught up.</Text>
        <Button
          title={`See completed steps · ${finished}`}
          secondary
          icon="check"
          onPress={() =>
            router.push({ pathname: "/plan", params: { focus: "done" } })
          }
        />
      </View>
    );
  return (
    <View style={[s.card, { backgroundColor: c.sage }]}>
      <View style={s.between}>
        <Text style={s.eyebrow}>
          {next.day
            ? dayLabel(next.day, today) + " · My week"
            : "Next in my plan"}
        </Text>
        <Icon name={next.reminderAt ? "bell" : "plan"} size={20} />
      </View>
      <Text style={s.h3}>{next.title}</Text>
      <Text style={s.small}>
        {next.reminderAt
          ? `Reminder · ${taskDate(next)}`
          : serviceFor(next.category)?.shortTitle}
      </Text>
      {next.title === ideas[next.category].steps[1] ? (
        <AskSomeone
          key={next.id}
          slug={next.category}
          title="Draft a message"
        />
      ) : (
        <Button
          secondary
          title={`See ${serviceFor(next.category)?.shortTitle.toLowerCase()} options`}
          icon="arrow"
          onPress={() => router.push(`/support/${next.category}`)}
        />
      )}
      <View style={[s.row, { flexWrap: "wrap" }]}>
        <View style={{ flexGrow: 1 }}>
          <Button
            title="Mark done"
            icon="check"
            disabled={busy}
            onPress={() => {
              void complete(next.id, true);
            }}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit next step: ${next.title}`}
          onPress={() => router.push(`/step/${next.id}`)}
          style={{
            minHeight: 48,
            paddingHorizontal: 14,
            justifyContent: "center",
          }}
        >
          <Text style={s.link}>Edit step</Text>
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({
            pathname: "/plan",
            params: { focus: "next", date: "" },
          })
        }
        style={{ minHeight: 44, justifyContent: "center" }}
      >
        <Text style={s.link}>
          My week · {pending.length}{" "}
          {pending.length === 1 ? "next step" : "next steps"}
        </Text>
      </Pressable>
    </View>
  );
}
