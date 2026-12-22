import { Week, RememberPlan, useToday } from "../../ui/Week";
import { dayLabel, nextWeek, validDay, dayFrom } from "../../domain/week";
import { AskSomeone, ReplyToOffer } from "../../ui/AskSomeone";
import React, { useState } from "react";
import { Platform, Text, View, Pressable } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useVillage, taskDate } from "../../state/VillageContext";
import { serviceFor, ideas } from "../../domain/catalog";
import { reminderDate, nextSteps } from "../../domain/model";
import { Button, Chip, Screen, Sheet } from "../../ui/Elements";
import { Icon } from "../../ui/Icon";
import { c, s } from "../../ui/theme";
export default function Plan() {
  const {
    state,
    complete,
    removeTask,
    remind,
    busy,
    changeTask,
    task: addTask,
  } = useVillage();
  const today = useToday();
  const { focus, date } = useLocalSearchParams<{
    focus?: string;
    date?: string;
  }>();
  const day =
    validDay(date) &&
    date >= today &&
    date <= dayFrom(today, 13) &&
    focus !== "done"
      ? date
      : undefined;
  const [move, setMove] = useState<string | null>(null);
  const moving = state.tasks.find((t) => t.id === move);
  const choose = (date?: string) =>
    router.setParams({ date: date ?? "", focus: "next" });
  const showDone = state.tasks.length > 0 && focus === "done";
  const setShowDone = (done: boolean) =>
    router.setParams({ focus: done ? "done" : "next", date: "" });
  const [reminder, setReminder] = useState<string | null>(null);
  const shown = showDone
      ? state.tasks.filter((t) => t.done).reverse()
      : nextSteps(state).filter((t) => !day || t.day === day),
    pending = state.tasks.filter((t) => !t.done).length;
  const [selectedNeed, setSelectedNeed] = useState("");
  const choices = state.village.needs;
  const suggestion = choices.includes(selectedNeed)
    ? selectedNeed
    : choices.at(-1);
  const [adding, setAdding] = useState(false);
  const allDone = state.tasks.length > 0 && pending === 0;
  return (
    <Screen eyebrow="MY PLAN" title="My week">
      <View style={{ marginTop: -20 }}>
        <Week today={today} day={day} choose={choose} />
      </View>
      {(!!state.tasks.length || !suggestion) && (
        <Button
          title={
            day ? `Add a step · ${dayLabel(day, today)}` : "Add a next step"
          }
          icon="plus"
          disabled={state.tasks.length >= 25}
          onPress={() =>
            router.push({
              pathname: "/step/new",
              params: { category: suggestion, day },
            })
          }
        />
      )}
      {state.tasks.length >= 25 && (
        <Text style={s.small}>
          Your plan has 25 steps. Remove a finished step to make room for
          another.
        </Text>
      )}
      {!!state.tasks.length && (
        <View style={s.wrap}>
          <Chip
            title={`Next steps · ${pending}`}
            selected={!showDone && !day}
            onPress={() => setShowDone(false)}
          />
          <Chip
            title={`Done · ${state.tasks.length - pending}`}
            selected={showDone}
            onPress={() => setShowDone(true)}
          />
        </View>
      )}
      {!state.tasks.length && suggestion ? (
        <View style={[s.card, { backgroundColor: c.sage }]}>
          <Text style={s.eyebrow}>FROM YOUR VILLAGE</Text>
          <Text role="heading" aria-level={2} style={s.h2}>
            Start with {serviceFor(suggestion)?.shortTitle.toLowerCase()}
          </Text>
          {choices.length > 1 && (
            <View style={s.wrap}>
              {choices.map((slug) => (
                <Chip
                  key={slug}
                  title={serviceFor(slug)!.shortTitle}
                  selected={slug === suggestion}
                  onPress={() => setSelectedNeed(slug)}
                />
              ))}
            </View>
          )}
          <Text style={s.body}>
            {day
              ? `Pick a step for ${dayLabel(day, today).toLowerCase()}.`
              : "Pick a step to add it to your plan. You can give it a day later."}
          </Text>
          {ideas[suggestion].steps.map((title) => (
            <Pressable
              key={title}
              accessibilityRole="button"
              accessibilityLabel={`Add to plan · ${title}`}
              disabled={busy || adding}
              style={({ pressed }) => [
                s.card,
                s.row,
                { padding: 14, backgroundColor: pressed ? c.paper : c.cream },
              ]}
              onPress={async () => {
                if (adding) return;
                setAdding(true);
                try {
                  if (await addTask(title, suggestion, day)) choose(day);
                } finally {
                  setAdding(false);
                }
              }}
            >
              <Text style={[s.label, { flex: 1, lineHeight: 20 }]}>
                {title}
              </Text>
              <Icon name="plus" size={18} />
            </Pressable>
          ))}
          <Button
            title="See all categories"
            secondary
            icon="plus"
            onPress={() =>
              router.push({
                pathname: "/step/new",
                params: { category: suggestion, day },
              })
            }
          />
        </View>
      ) : day && !shown.length ? (
        <View style={[s.card, { backgroundColor: c.sage }]}>
          <Text style={s.h3}>
            Nothing planned for {dayLabel(day, today).toLowerCase()}.
          </Text>
          <Text style={s.body}>
            Leave it open or add something that would make the day easier.
          </Text>
          <Button secondary title="Show all steps" onPress={() => choose()} />
        </View>
      ) : (
        shown.length === 0 && (
          <View
            style={[s.card, { backgroundColor: c.sage, paddingVertical: 30 }]}
          >
            <Icon name={showDone ? "check" : "plan"} size={30} />
            <Text style={s.h2}>
              {showDone
                ? "No completed steps yet"
                : allDone
                  ? "You’re all caught up."
                  : "What’s on your mind?"}
            </Text>
            <Text style={s.body}>
              {showDone
                ? "Your finished steps will live here."
                : allDone
                  ? "You can find your finished steps in Done."
                  : "A meal delivery, a child care enquiry or a call with a friend. Save a kind of support for ideas, or add a step above."}
            </Text>
            {!showDone && !allDone && (
              <Button
                secondary
                title="Find support"
                onPress={() => router.push("/explore")}
              />
            )}
          </View>
        )
      )}
      {shown.map((item) => (
        <View key={item.id} style={s.card}>
          <View style={[s.between, { flexWrap: "wrap", gap: 4 }]}>
            <Text style={s.eyebrow}>{dayLabel(item.day, today)}</Text>
            {!item.done && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Choose a day for ${item.title}`}
                onPress={() => setMove(item.id)}
                style={{ minHeight: 44, justifyContent: "center" }}
              >
                <Text style={s.link}>
                  {item.day ? "Change day" : "Choose a day"}
                </Text>
              </Pressable>
            )}
          </View>
          <View style={s.row}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel={`Mark ${item.title} ${item.done ? "not done" : "done"}`}
              accessibilityState={{ checked: item.done, disabled: busy }}
              aria-checked={item.done}
              disabled={busy}
              onPress={() => {
                void complete(item.id, !item.done);
              }}
              style={{
                width: 44,
                height: 44,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  borderWidth: 1,
                  borderColor: c.forest,
                  backgroundColor: item.done ? c.forest : c.cream,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {item.done && <Icon name="check" size={17} color={c.cream} />}
              </View>
            </Pressable>
            <View style={{ flex: 1, gap: 6 }}>
              <Text
                style={[
                  s.label,
                  {
                    fontSize: 15,
                    lineHeight: 22,
                    textDecorationLine: item.done ? "line-through" : "none",
                  },
                ]}
              >
                {item.title}
              </Text>
              <Text style={s.small}>
                {serviceFor(item.category)?.shortTitle}
              </Text>
            </View>
          </View>
          {!item.done &&
            (item.title === ideas[item.category].steps[1] ? (
              <AskSomeone slug={item.category} />
            ) : (
              <Button
                secondary
                title={`See ${serviceFor(item.category)?.shortTitle.toLowerCase()} options`}
                icon="arrow"
                onPress={() => router.push(`/support/${item.category}`)}
              />
            ))}
          {item.done && (
            <Button
              title={`Plan again · ${dayLabel(nextWeek(item.day, today), today)}`}
              disabled={
                adding ||
                busy ||
                state.tasks.length >= 25 ||
                state.tasks.some(
                  (other) =>
                    !other.done &&
                    other.title === item.title &&
                    other.category === item.category &&
                    other.day === nextWeek(item.day, today),
                )
              }
              secondary
              icon="plus"
              onPress={async () => {
                if (adding) return;
                setAdding(true);
                try {
                  if (
                    await addTask(
                      item.title,
                      item.category,
                      nextWeek(item.day, today),
                    )
                  )
                    choose(
                      nextWeek(item.day, today) <= dayFrom(today, 13)
                        ? nextWeek(item.day, today)
                        : undefined,
                    );
                } finally {
                  setAdding(false);
                }
              }}
            />
          )}
          {!!item.reminderAt && (
            <Text style={s.small}>Reminder time · {taskDate(item)}</Text>
          )}
          <View style={[s.between, { flexWrap: "wrap", gap: 6 }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Edit step ${item.title}`}
              onPress={() => router.push(`/step/${item.id}`)}
              style={{ minHeight: 44, justifyContent: "center" }}
            >
              <Text style={s.link}>Edit step</Text>
            </Pressable>
            {!item.done && Platform.OS !== "web" && (
              <Pressable
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel={`Set reminder for ${item.title}`}
                onPress={() => setReminder(item.id)}
                style={[s.row, { minHeight: 44 }]}
              >
                <Icon name="bell" size={17} />
                <Text style={s.link}>
                  {item.reminderAt ? "Change reminder" : "Remind me"}
                </Text>
              </Pressable>
            )}
            <Pressable
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel={`Remove step ${item.title}`}
              onPress={() => {
                void removeTask(item.id);
              }}
              style={{
                minHeight: 44,
                minWidth: 44,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="close" size={17} />
            </Pressable>
          </View>
        </View>
      ))}
      <ReplyToOffer />
      <RememberPlan />
      <Text style={s.small}>
        These are your own next steps. Village doesn’t send requests or book a
        service when you add or complete one.
      </Text>
      <Sheet
        open={!!moving}
        title="When would suit you?"
        onClose={() => setMove(null)}
      >
        {moving && (
          <>
            <Text style={s.h3}>{moving.title}</Text>
            <Week
              picker
              today={today}
              day={moving.day}
              choose={async (value) => {
                if (
                  await changeTask(
                    moving.id,
                    moving.title,
                    moving.category,
                    value ?? null,
                  )
                ) {
                  setMove(null);
                  choose();
                }
              }}
            />
            {!!moving.reminderAt && (
              <Text style={s.body}>
                Your reminder stays at {taskDate(moving)}. You can change it
                separately.
              </Text>
            )}
            <Button secondary title="Close" onPress={() => setMove(null)} />
          </>
        )}
      </Sheet>
      <Sheet
        open={!!reminder}
        title="A gentle nudge"
        onClose={() => setReminder(null)}
      >
        <Text style={s.body}>
          Choose when your phone should remind you. The notification won’t show
          personal details.
        </Text>
        {(
          [
            ["hour", "In an hour"],
            ["tomorrow", "Tomorrow at 9 am"],
            ["week", "In a week at 9 am"],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            secondary
            title={label}
            disabled={busy}
            onPress={() => {
              const id = reminder!;
              setReminder(null);
              void remind(id, reminderDate(key));
            }}
          />
        ))}
        {state.tasks.find((t) => t.id === reminder)?.notificationId && (
          <Button
            title="Remove reminder"
            secondary
            disabled={busy}
            onPress={() => {
              const id = reminder!;
              setReminder(null);
              void remind(id);
            }}
          />
        )}
      </Sheet>
    </Screen>
  );
}
