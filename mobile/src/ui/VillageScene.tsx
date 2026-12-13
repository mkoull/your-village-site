import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Line } from "react-native-svg";
import { router } from "expo-router";
import { services, serviceFor } from "../domain/catalog";
import { useVillage } from "../state/VillageContext";
import { c, f } from "./theme";
import { Icon, Mark } from "./Icon";

export function VillageScene() {
  const { state, select } = useVillage();
  const recent = serviceFor(state.village.needs.at(-1) ?? "");
  const [width, setWidth] = useState(300);
  const { fontScale } = useWindowDimensions();
  const list = fontScale > 1.2 || width < 244;
  const centre = width / 2,
    radius = width * 0.36;
  return (
    <LinearGradient
      colors={["#53674E", "#2C473E"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.scene}
    >
      <Text style={styles.eyebrow}>YOUR CIRCLE OF SUPPORT</Text>
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={[styles.map, list ? styles.list : styles.circle]}
      >
        {!list && (
          <>
            <Svg
              width={width}
              height={width}
              style={StyleSheet.absoluteFill}
              aria-hidden={true}
            >
              <Circle
                cx={centre}
                cy={centre}
                r={radius}
                stroke="#D6DFCC30"
                strokeWidth={1}
                fill="none"
              />
              {services.map((service, i) => {
                const x = centre + radius * Math.sin((i * Math.PI) / 4),
                  y = centre - radius * Math.cos((i * Math.PI) / 4);
                return (
                  <Line
                    key={service.slug}
                    x1={centre}
                    y1={centre}
                    x2={x}
                    y2={y}
                    stroke={
                      state.village.needs.includes(service.slug)
                        ? "#ECCD8790"
                        : "#D6DFCC20"
                    }
                    strokeWidth={1}
                  />
                );
              })}
            </Svg>
            <View style={[styles.you, { left: centre - 34, top: centre - 34 }]}>
              <Mark size={23} />
              <Text style={styles.youText}>You</Text>
            </View>
          </>
        )}
        {services.map((service, i) => {
          const selected = state.village.needs.includes(service.slug);
          return (
            <Pressable
              key={service.slug}
              accessibilityRole="button"
              accessibilityLabel={`${selected ? "Remove" : "Save"} ${service.shortTitle}`}
              accessibilityState={{ selected }}
              aria-pressed={selected}
              onPress={() => select(service.slug, !selected)}
              style={({ pressed }) => [
                styles.node,
                { opacity: pressed ? 0.75 : 1 },
                list
                  ? styles.listNode
                  : {
                      left: centre + radius * Math.sin((i * Math.PI) / 4) - 34,
                      top: centre - radius * Math.cos((i * Math.PI) / 4) - 27,
                    },
              ]}
            >
              <View style={[styles.light, selected && styles.lit]}>
                <Icon
                  name={service.slug}
                  size={23}
                  color={selected ? c.goldInk : "#E1E7D8"}
                />
                <View
                  style={[
                    styles.tick,
                    !selected && { backgroundColor: "#E6E7D9" },
                  ]}
                >
                  <Icon
                    name={selected ? "check" : "plus"}
                    size={11}
                    color={selected ? c.goldInk : c.forest}
                  />
                </View>
              </View>
              <Text style={[styles.name, selected && { color: "#FFE5A8" }]}>
                {service.shortTitle}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          recent
            ? router.push(`/support/${recent.slug}`)
            : router.push("/explore")
        }
        style={({ pressed }) => [
          styles.open,
          {
            opacity: pressed ? 0.75 : 1,
            backgroundColor: recent ? "#FFE4A8" : "#F8F6EF",
          },
        ]}
      >
        <Text style={styles.hint}>
          {recent
            ? `See options for ${recent.shortTitle.toLowerCase()}`
            : "Browse all support"}
        </Text>
        <Icon name="arrow" size={18} />
      </Pressable>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({
  scene: {
    borderRadius: 30,
    paddingTop: 24,
    paddingBottom: 22,
    paddingHorizontal: 4,
    marginHorizontal: -6,
    overflow: "hidden",
  },
  eyebrow: {
    fontFamily: f.medium,
    fontSize: 10,
    letterSpacing: 1.4,
    textAlign: "center",
    color: "#E1E5D2",
  },
  map: {
    width: "100%",
    maxWidth: 342,
    alignSelf: "center",
    marginVertical: 12,
  },
  circle: { aspectRatio: 1 },
  list: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    rowGap: 16,
  },
  listNode: { position: "relative", width: "48%" },
  node: {
    position: "absolute",
    width: 68,
    minHeight: 68,
    alignItems: "center",
    gap: 6,
  },
  light: {
    width: 46,
    height: 46,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#CDD5C85C",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF08",
  },
  lit: {
    borderColor: "#F9E3A1",
    backgroundColor: c.gold,
    boxShadow: "0px 0px 22px 3px rgba(247, 209, 125, 0.35)",
  },
  tick: {
    position: "absolute",
    right: -1,
    top: -1,
    width: 16,
    height: 16,
    backgroundColor: "#FFF0C8",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: f.medium,
    fontSize: 11,
    color: "#E1E7D8",
    textAlign: "center",
  },
  you: {
    position: "absolute",
    width: 68,
    height: 68,
    borderRadius: 43,
    backgroundColor: "#F3E7BC",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0px 0px 28px 8px rgba(247, 209, 125, 0.15)",
  },
  youText: { fontFamily: f.heading, fontSize: 24, color: c.deep },
  open: {
    minHeight: 48,
    padding: 12,
    marginHorizontal: 16,
    borderRadius: 25,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  hint: {
    fontFamily: f.bold,
    fontSize: 14,
    textAlign: "center",
    color: c.deep,
    flexShrink: 1,
  },
});
