import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useUiScale } from '@/hooks/use-ui-scale';

type TextLinkProps = {
  label: string;
  onPress: () => void;
};

/** A standalone underlined link with a large tap area. */
export function TextLink({ label, onPress }: TextLinkProps) {
  const { minTap } = useUiScale();

  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      style={[styles.link, { minHeight: minTap }]}>
      <ThemedText themeColor="accent" style={styles.text}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontWeight: 700,
    textDecorationLine: 'underline',
  },
});
