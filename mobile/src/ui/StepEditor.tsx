import { Week, useToday } from "./Week";
import React, { useState } from "react";
import { Platform, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useVillage, taskDate } from "../state/VillageContext";
import { services, ideas } from "../domain/catalog";
import type { Task } from "../domain/model";
import { Button, Chip, Screen } from "./Elements";
import { c, s } from "./theme";

export function StepEditor({
  task,
  initialDay,
  initialCategory = "food",
  initialTitle = "",
}: {
  task?: Task;
  initialCategory?: string;
  initialTitle?: string;
  initialDay?: string;
}) {
  const [category, setCategory] = useState(task?.category ?? initialCategory);
  const today = useToday();
  const [day, setDay] = useState(task?.day ?? initialDay);
  const web = Platform.OS === "web";
  const [title, setTitle] = useState(
    task?.title ?? (initialTitle || (web ? ideas[category].steps[0] : "")),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { state, task: addTask, changeTask, busy } = useVillage();
  const full = !task && state.tasks.length >= 25;
  const unchanged =
    !!task &&
    title.trim() === task.title &&
    category === task.category &&
    day === task.day;
  const back = () =>
    router.canGoBack() ? router.back() : router.replace("/plan");
  return (
    <Screen
      eyebrow={task ? "YOUR PLAN, AT YOUR PACE" : "YOUR NEXT STEP"}
      title={task ? "Edit this step" : "Add a next step"}
      subtitle={
        task
          ? "Adjust this step as life changes."
          : "Pick something you’d like to come back to this week."
      }
    >
      <Text style={s.label}>What would you like to do?</Text>
      <View style={{ gap: 8 }}>
        {ideas[category].steps.map((option) => (
          <Chip
            key={option}
            title={option}
            selected={title === option}
            onPress={() => setTitle(option)}
          />
        ))}
      </View>
      {!web && (
        <TextInput
          accessibilityLabel="Next step"
          value={title}
          onChangeText={setTitle}
          maxLength={96}
          placeholder="Ask about meal delivery"
          placeholderTextColor={c.muted}
          style={s.input}
          returnKeyType="done"
        />
      )}
      <Text style={s.label}>Related support</Text>
      <View style={s.wrap}>
        {services.map((service) => (
          <Chip
            key={service.slug}
            title={service.shortTitle}
            selected={category === service.slug}
            onPress={() => {
              if (service.slug === category) return;
              if (web || !title.trim() || ideas[category].steps.includes(title))
                setTitle(ideas[service.slug].steps[0]);
              setCategory(service.slug);
            }}
          />
        ))}
      </View>
      <Text style={s.label}>When would suit you?</Text>
      <Week today={today} day={day} choose={setDay} picker />
      {!!task?.reminderAt && (
        <View style={[s.card, { backgroundColor: c.sage }]}>
          <Text style={s.label}>Your reminder stays set</Text>
          <Text style={s.body}>{taskDate(task)}</Text>
          <Text style={s.small}>Change the time in My plan.</Text>
        </View>
      )}
      <Text style={s.small}>
        {web
          ? "Choose a suggested step. You can change the day later."
          : "Pick a suggestion or write your own. Leave contact and health details out."}
      </Text>
      {(full || error) && (
        <Text
          accessibilityLiveRegion="polite"
          style={[s.body, { color: c.danger }]}
        >
          {full
            ? "Your plan has 25 steps. Remove a finished step to make room for another."
            : error}
        </Text>
      )}
      <Button
        title={saving ? "Saving…" : task ? "Save changes" : "Add to my plan"}
        disabled={saving || busy || !title.trim() || full || unchanged}
        onPress={() => {
          setSaving(true);
          setError("");
          const save = task
            ? changeTask(task.id, title, category, day ?? null)
            : addTask(title, category, day);
          void save.then((ok) => {
            setSaving(false);
            if (ok) {
              if (task) back();
              else
                router.replace({
                  pathname: "/plan",
                  params: { focus: "next", date: "" },
                });
            } else setError("This step couldn’t be updated. Please try again.");
          });
        }}
      />
      <Button title="Cancel" secondary disabled={saving} onPress={back} />
    </Screen>
  );
}
