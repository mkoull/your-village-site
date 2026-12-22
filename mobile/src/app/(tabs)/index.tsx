import React, { useState } from "react";
import {
  Text,
  View,
  Pressable,
  TextInput,
  Platform,
  Image,
  useWindowDimensions,
} from "react-native";
import { router } from "expo-router";
import { useVillage } from "../../state/VillageContext";
import {
  services,
  serviceFor,
  ideas,
  supportRoles,
} from "../../domain/catalog";
import { supportProgressOptions } from "../../domain/model";
import { Brand, Button, Chip, Screen, Sheet } from "../../ui/Elements";
import { VillageScene } from "../../ui/VillageScene";
import { ReplyToOffer } from "../../ui/AskSomeone";
import { NextStepCard } from "../../ui/NextStepCard";
import { Icon } from "../../ui/Icon";
import { c, f, s } from "../../ui/theme";
export default function Home() {
  const { state, person, changePerson, removePerson, remembered } =
    useVillage();
  const [adding, setAdding] = useState(false),
    [label, setLabel] = useState(""),
    [category, setCategory] = useState("food"),
    [saving, setSaving] = useState(false),
    [editing, setEditing] = useState<string | null>(null),
    [formError, setFormError] = useState("");
  const count = state.village.needs.length;
  const { width, fontScale } = useWindowDimensions();
  const wide = width >= 880 && fontScale <= 1.15;
  const recent = state.village.needs.at(-1);
  const [returning] = useState(
    () =>
      !!(
        state.tasks.length ||
        state.people.length ||
        state.welcomed ||
        remembered
      ),
  );
  const closeEditor = () => {
    if (!saving) setAdding(false);
  };
  return (
    <Screen wide={wide}>
      <View style={[s.between, { flexWrap: "wrap", gap: 6 }]}>
        <Brand />
        <Text
          accessibilityLiveRegion="polite"
          style={[s.small, { color: c.forest }]}
        >
          {count ? `${count} saved` : "Family planner"}
        </Text>
      </View>
      <View
        style={
          wide
            ? { flexDirection: "row", gap: 48, alignItems: "flex-start" }
            : { gap: 24 }
        }
      >
        <View style={[{ gap: 18 }, wide && { flex: 1 }]}>
          <View style={{ gap: 8 }}>
            <Text
              role="heading"
              aria-level={1}
              style={[
                s.h1,
                width < 435 && {
                  fontSize: width < 360 ? 26 : 31,
                  lineHeight: 36,
                },
              ]}
            >
              {returning ? "Welcome " : "What would help "}
              <Text style={{ fontFamily: f.italic, color: c.forest }}>
                {returning ? "back." : "today?"}
              </Text>
            </Text>
            <Text style={s.body}>
              {returning
                ? "Pick up your plan or choose something new for today."
                : "Find a service, ask a friend or plan one thing for this week."}
            </Text>
          </View>
          {!wide && state.tasks.length > 0 && <NextStepCard />}
          <VillageScene />
        </View>
        <View style={[{ gap: 18 }, wide && { flex: 1, paddingTop: 4 }]}>
          {wide && state.tasks.length > 0 && <NextStepCard />}
          {recent ? (
            <>
              <View style={[s.between, { flexWrap: "wrap", gap: 4 }]}>
                <Text role="heading" aria-level={2} style={s.h2}>
                  Saved support
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push("/explore")}
                  style={{ minHeight: 44, justifyContent: "center" }}
                >
                  <Text style={s.link}>Explore more</Text>
                </Pressable>
              </View>
              {state.village.needs.map((slug) => {
                const service = serviceFor(slug)!;
                const progress = supportProgressOptions.find(
                  (p) =>
                    p.value === (state.village.progress[slug] || "exploring"),
                );
                return (
                  <Pressable
                    key={slug}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${service.title}`}
                    onPress={() => router.push(`/support/${slug}`)}
                    style={[s.card, s.row]}
                  >
                    <View
                      style={{
                        backgroundColor: "#F6EBCB",
                        padding: 12,
                        borderRadius: 18,
                      }}
                    >
                      <Icon name={slug} />
                    </View>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={s.h3}>{service.shortTitle}</Text>
                      <Text style={s.small}>{ideas[slug].summary}</Text>
                      <Text
                        style={{
                          fontFamily: f.medium,
                          fontSize: 11,
                          color: c.forest,
                        }}
                      >
                        {progress?.label}
                      </Text>
                    </View>
                    <Icon name="arrow" size={18} />
                  </Pressable>
                );
              })}
              <ReplyToOffer />
              {!state.tasks.length && (
                <Button
                  title="Choose a step for this week"
                  icon="plan"
                  onPress={() => router.push("/plan")}
                />
              )}
            </>
          ) : (
            <View style={[s.card, { padding: 0, overflow: "hidden", gap: 0 }]}>
              <View style={{ width: "100%", aspectRatio: 2.05 }}>
                <Image
                  source={require("../../../assets/over-tea.jpg")}
                  accessible={false}
                  resizeMode="cover"
                  style={{ width: "100%", height: "100%" }}
                />
              </View>
              <View style={{ gap: 14, padding: 20 }}>
                <Text role="heading" aria-level={2} style={s.h2}>
                  “Let me know how I can help.”
                </Text>
                <Text style={s.body}>
                  If someone’s offered, here are a few ways to take them up on
                  it. You can change every word.
                </Text>
                <ReplyToOffer />
              </View>
            </View>
          )}
        </View>
      </View>
      <View style={s.divider} />
      <View style={{ gap: 7 }}>
        <Text role="heading" aria-level={2} style={s.h2}>
          Who’s in your corner?
        </Text>
        <Text style={s.body}>
          Keep track of the people you already turn to and what they can help
          with. Adding someone here won’t contact them.
        </Text>
      </View>
      {state.people.map((p) => (
        <View key={p.id} style={[s.card, s.row]}>
          <Icon name={p.category} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${p.label}`}
            onPress={() => {
              setEditing(p.id);
              setLabel(p.label);
              setCategory(p.category);
              setFormError("");
              setAdding(true);
            }}
            style={{ flex: 1, minHeight: 48, justifyContent: "center", gap: 4 }}
          >
            <Text style={s.label}>{p.label}</Text>
            <Text style={s.small}>
              {serviceFor(p.category)?.shortTitle} · Edit
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${p.label}`}
            onPress={() => removePerson(p.id)}
            style={{
              minHeight: 44,
              minWidth: 44,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="close" size={16} />
          </Pressable>
        </View>
      ))}
      <Button
        title="Add someone I know"
        secondary
        icon="plus"
        disabled={state.people.length >= 12}
        onPress={() => {
          setEditing(null);
          setLabel("");
          setCategory(recent ?? "food");
          setFormError("");
          setAdding(true);
        }}
      />
      {state.people.length >= 12 && (
        <Text style={s.small}>
          You’ve added 12 existing supports. Edit one above, or remove one to
          make room.
        </Text>
      )}
      <Text style={s.small}>
        {Platform.OS === "web"
          ? remembered
            ? "Your plan is remembered in this browser. Change this in Settings."
            : "Your plan stays in this tab. You can choose to remember it in Settings."
          : "Your village is private to this device. No account or cloud sync is needed."}
      </Text>
      <Sheet
        open={adding}
        title={editing ? "A little change of plan?" : "Who’s in your corner?"}
        onClose={closeEditor}
      >
        {Platform.OS === "web" ? (
          <View style={s.wrap}>
            {supportRoles.map((role) => (
              <Chip
                key={role}
                selected={label === role}
                title={role}
                onPress={() => setLabel(role)}
              />
            ))}
          </View>
        ) : (
          <>
            <Text style={s.body}>
              Use a short label. Leave out phone numbers, addresses and health
              details.
            </Text>
            <Text style={s.label}>Support label</Text>
            <TextInput
              accessibilityLabel="Support label"
              placeholder="A friend who cooks"
              placeholderTextColor={c.muted}
              style={s.input}
              value={label}
              maxLength={48}
              onChangeText={setLabel}
            />
          </>
        )}
        <Text style={s.label}>What do they help with?</Text>
        <View style={s.wrap}>
          {services.map((service) => (
            <Chip
              key={service.slug}
              title={service.shortTitle}
              selected={category === service.slug}
              onPress={() => setCategory(service.slug)}
            />
          ))}
        </View>
        {!!formError && (
          <Text
            accessibilityLiveRegion="polite"
            style={[s.body, { color: c.danger }]}
          >
            {formError}
          </Text>
        )}
        <Button
          title={
            saving ? "Saving…" : editing ? "Save changes" : "Add to my village"
          }
          disabled={!label.trim() || saving}
          onPress={() => {
            setSaving(true);
            setFormError("");
            void (
              editing
                ? changePerson(editing, label, category)
                : person(label, category)
            ).then((ok) => {
              setSaving(false);
              if (ok) {
                setAdding(false);
                setLabel("");
              } else
                setFormError(
                  "This support couldn’t be saved. Please try again.",
                );
            });
          }}
        />
        <Button
          title="Cancel"
          secondary
          disabled={saving}
          onPress={closeEditor}
        />
      </Sheet>
    </Screen>
  );
}
