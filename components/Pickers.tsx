import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Minus, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { clockParts } from '@/lib/date';
import type { Clock } from '@/lib/types';
import { colors, fonts, radius } from '@/theme';
import { Button } from './ui';

/** Opens the platform's native picker. Returns false where there is none (web). */
function openNative(mode: 'date' | 'time', value: Date, onPick: (d: Date) => void, ios: (open: boolean) => void, min?: Date) {
  if (Platform.OS === 'android') {
    DateTimePickerAndroid.open({ value, mode, minimumDate: min, onValueChange: (_e, d) => onPick(d) });
    return true;
  }
  if (Platform.OS === 'ios') {
    ios(true);
    return true;
  }
  return false;
}

function IOSSheet({ open, mode, value, onDone, min }: {
  open: boolean;
  mode: 'date' | 'time';
  value: Date;
  onDone: (d: Date | null) => void;
  min?: Date;
}) {
  const [draft, setDraft] = useState(value);
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={() => onDone(null)}>
      <Pressable style={s.scrim} onPress={() => onDone(null)} />
      <View style={s.sheet}>
        <DateTimePicker
          value={draft}
          mode={mode}
          minimumDate={min}
          display={mode === 'date' ? 'inline' : 'spinner'}
          accentColor={colors.accent}
          onValueChange={(_e, d) => setDraft(d)}
        />
        <Button title="Done" onPress={() => onDone(draft)} />
      </View>
    </Modal>
  );
}

/** A big tappable clock with ±15 min steppers (steppers also make it work on web). */
export function TimeField({ value, onChange, label }: { value: Clock; onChange: (c: Clock) => void; label: string }) {
  const [ios, setIos] = useState(false);
  const mins = value.hour * 60 + value.minute;
  const set = (m: number) => {
    const x = ((m % 1440) + 1440) % 1440;
    onChange({ hour: Math.floor(x / 60), minute: x % 60 });
  };
  const asDate = new Date();
  asDate.setHours(value.hour, value.minute, 0, 0);
  const p = clockParts(mins);
  return (
    <View style={s.timeRow}>
      <Pressable style={s.step} onPress={() => set(mins - 15)} accessibilityLabel={`${label} 15 minutes earlier`}>
        <Minus size={20} color={colors.ink} strokeWidth={1.75} />
      </Pressable>
      <Pressable
        style={s.timeCenter}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${p.time} ${p.meridiem}`}
        onPress={() => openNative('time', asDate, (d) => set(d.getHours() * 60 + d.getMinutes()), setIos)}
      >
        <Text style={s.time}>{p.time}</Text>
        <Text style={s.meridiem}>{p.meridiem}</Text>
      </Pressable>
      <Pressable style={s.step} onPress={() => set(mins + 15)} accessibilityLabel={`${label} 15 minutes later`}>
        <Plus size={20} color={colors.ink} strokeWidth={1.75} />
      </Pressable>
      {Platform.OS === 'ios' ? (
        <IOSSheet
          open={ios}
          mode="time"
          value={asDate}
          onDone={(d) => {
            setIos(false);
            if (d) set(d.getHours() * 60 + d.getMinutes());
          }}
        />
      ) : null}
    </View>
  );
}

/** Hook for picking a calendar date with the native UI. `element` must be rendered. */
export function useDatePicker(onPick: (d: Date) => void) {
  const [ios, setIos] = useState(false);
  const [value, setValue] = useState(new Date());
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return {
    available: Platform.OS !== 'web',
    open: (current?: Date) => {
      const v = current ?? new Date();
      setValue(v);
      openNative('date', v, onPick, setIos, today);
    },
    element:
      Platform.OS === 'ios' ? (
        <IOSSheet
          key={value.toISOString()}
          open={ios}
          mode="date"
          value={value}
          min={today}
          onDone={(d) => {
            setIos(false);
            if (d) onPick(d);
          }}
        />
      ) : null,
  };
}

const s = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(11,11,15,0.3)' },
  sheet: { backgroundColor: colors.bg, padding: 24, paddingBottom: 40, borderTopLeftRadius: 28, borderTopRightRadius: 28, gap: 16 },
  timeRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.card, padding: 8 },
  step: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  timeCenter: { flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 6 },
  time: { fontFamily: fonts.sansSemi, fontSize: 36, color: colors.ink, fontVariant: ['tabular-nums'] },
  meridiem: { fontFamily: fonts.sansMedium, fontSize: 16, color: colors.secondary },
});
