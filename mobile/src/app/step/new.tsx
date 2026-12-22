import { validDay } from "../../domain/week";
import React from "react";
import { useLocalSearchParams } from "expo-router";
import { slugs, ideas } from "../../domain/catalog";
import { StepEditor } from "../../ui/StepEditor";

export default function NewStep() {
  const params = useLocalSearchParams<{ category?: string; day?: string }>();
  const valid =
    typeof params.category === "string" && slugs.includes(params.category);
  const category = valid ? params.category! : "food";
  return (
    <StepEditor
      initialDay={validDay(params.day) ? params.day : undefined}
      initialCategory={category}
      initialTitle={valid ? ideas[category].steps[0] : ""}
    />
  );
}
