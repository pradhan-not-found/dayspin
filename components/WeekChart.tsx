import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Defs, Line, Rect } from "react-native-svg";
import type { DotState } from "@/lib/stats";
import { colors, fonts } from "@/theme";
import { AURA, AuraStops, useGradientId } from "./Aura";

type Day = { key: string; label: string; state: DotState };

/** How tall each outcome stands, as a share of the plot height. */
const HEIGHT: Record<DotState, number> = {
  done: 1,
  partly: 0.58,
  missed: 0.22,
  none: 0.06,
  pending: 0.06,
};
const PLOT = 132;
const BAR = 26;

/** A seven-day bar chart: done and partly days fill with the aura gradient, missed days stay grey. */
export function WeekChart({ days }: { days: Day[] }) {
  const id = useGradientId("week");
  // Measured, so the plot always fits its card.
  const [width, setWidth] = useState(0);
  const done = days.filter((d) => d.state === "done").length;
  const partly = days.filter((d) => d.state === "partly").length;
  const step = width / days.length;

  return (
    <View style={s.card}>
      <View style={s.head}>
        <View>
          <Text style={s.value}>
            {done}
            <Text style={s.of}> / 7</Text>
          </Text>
          <Text style={s.caption}>
            days done this week{partly ? ` · ${partly} partly` : ""}
          </Text>
        </View>
      </View>

      <View
        onLayout={(e) =>
          setWidth(Math.max(0, Math.floor(e.nativeEvent.layout.width)))
        }
        style={{ height: PLOT + 8 }}
      >
        {width > 0 ? (
          <Svg width={width} height={PLOT + 8}>
            <Defs>
              <AuraStops id={id} />
            </Defs>
            {[0, 0.5, 1].map((g) => (
              <Line
                key={g}
                x1={0}
                x2={width}
                y1={4 + PLOT * (1 - g)}
                y2={4 + PLOT * (1 - g)}
                stroke={colors.hairline}
                strokeWidth={1}
                strokeDasharray={g === 0 ? undefined : "3 5"}
              />
            ))}
            {days.map((d, i) => {
              const h = Math.max(6, PLOT * HEIGHT[d.state]);
              const x = step * i + (step - BAR) / 2;
              const y = 4 + PLOT - h;
              const filled = d.state === "done" || d.state === "partly";
              // a faint full-height track behind each day keeps the chart legible when empty
              const track = (
                <Rect
                  key={`${d.key}-t`}
                  x={x}
                  y={4}
                  width={BAR}
                  height={PLOT}
                  rx={8}
                  fill="#F4F4F6"
                />
              );
              if (d.state === "pending") {
                return [
                  track,
                  <Rect
                    key={d.key}
                    x={x + 0.75}
                    y={4 + PLOT - 24}
                    width={BAR - 1.5}
                    height={24}
                    rx={8}
                    fill="none"
                    stroke={colors.ink}
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                  />,
                ];
              }
              return [
                track,
                <Rect
                  key={d.key}
                  x={x}
                  y={y}
                  width={BAR}
                  height={h}
                  rx={Math.min(8, h / 2)}
                  fill={
                    filled
                      ? `url(#${id})`
                      : d.state === "missed"
                        ? "#D6D6DB"
                        : "#E9E9EC"
                  }
                  opacity={d.state === "partly" ? 0.7 : 1}
                />,
              ];
            })}
          </Svg>
        ) : null}
      </View>

      <View style={s.labels}>
        {days.map((d) => (
          <Text
            key={d.key}
            style={[
              s.label,
              { width: step },
              d.state === "pending" && {
                color: colors.ink,
                fontFamily: fonts.sansSemi,
              },
            ]}
          >
            {d.label}
          </Text>
        ))}
      </View>

      <View style={s.legend}>
        <Key
          swatch={
            <LinearGradient
              colors={[...AURA]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.sw}
            />
          }
          text="Done"
        />
        <Key
          swatch={
            <LinearGradient
              colors={[...AURA]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[s.sw, { opacity: 0.7 }]}
            />
          }
          text="Partly"
        />
        <Key
          swatch={<View style={[s.sw, { backgroundColor: "#D6D6DB" }]} />}
          text="Missed"
        />
        <Key swatch={<View style={[s.sw, s.swToday]} />} text="Today" />
      </View>
    </View>
  );
}

function Key({ swatch, text }: { swatch: React.ReactNode; text: string }) {
  return (
    <View style={s.key}>
      {swatch}
      <Text style={s.keyText}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: 28,
    padding: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  head: { marginBottom: 18 },
  value: {
    fontFamily: fonts.display,
    fontSize: 40,
    lineHeight: 42,
    letterSpacing: -2,
    color: colors.ink,
  },
  of: {
    fontFamily: fonts.sansMedium,
    fontSize: 20,
    letterSpacing: -0.4,
    color: colors.secondary,
  },
  caption: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.secondary,
    marginTop: 2,
  },
  labels: { flexDirection: "row", marginTop: 8 },
  label: {
    textAlign: "center",
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.secondary,
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
  },
  key: { flexDirection: "row", alignItems: "center", gap: 6 },
  keyText: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.secondary,
  },
  sw: { width: 10, height: 10, borderRadius: 3 },
  swToday: { borderWidth: 1.5, borderColor: colors.ink, borderStyle: "dashed" },
});
