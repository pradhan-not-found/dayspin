import { View } from 'react-native';
import { colors } from '@/theme';

export function StepBar({ step, total = 3 }: { step: number; total?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < step ? colors.accent : colors.hairline }}
        />
      ))}
    </View>
  );
}
