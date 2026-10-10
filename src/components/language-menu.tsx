import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { LANGUAGE_CHOICES } from '@/constants/profile-options';
import { Spacing } from '@/constants/theme';
import { setLanguage, type LanguageCode } from '@/i18n';
import { useTheme } from '@/hooks/use-theme';
import { useUiScale } from '@/hooks/use-ui-scale';

const GLOBE = '\u{1F310}';

/** Globe button for the top-right corner. Shows the current language and opens a small menu. */
export function LanguageMenu() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { minTap } = useUiScale();
  const [open, setOpen] = useState(false);

  const current = LANGUAGE_CHOICES.find((choice) => choice.value === i18n.language)?.label ?? 'English';

  function choose(code: string) {
    void setLanguage(code as LanguageCode);
    setOpen(false);
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('language.title')}: ${current}`}
        onPress={() => setOpen(true)}
        style={[
          styles.button,
          { minHeight: minTap, borderColor: theme.border, backgroundColor: theme.background },
        ]}>
        <ThemedText type="small">{GLOBE}</ThemedText>
        <ThemedText type="smallBold">{current}</ThemedText>
        <ThemedText type="small">{'▾'}</ThemedText>
      </Pressable>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          style={styles.backdrop}
          accessibilityLabel={t('common.close')}
          onPress={() => setOpen(false)}>
          <View
            style={[styles.menu, { backgroundColor: theme.background, borderColor: theme.border }]}>
            {LANGUAGE_CHOICES.map((choice) => {
              const selected = choice.value === i18n.language;
              return (
                <Pressable
                  key={choice.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => choose(choice.value)}
                  style={[
                    styles.item,
                    { minHeight: minTap },
                    selected && { backgroundColor: theme.backgroundElement },
                  ]}>
                  <ThemedText type="default" style={selected && styles.selectedText}>
                    {selected ? `✓ ${choice.label}` : choice.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.four,
    borderWidth: 1,
  },
  backdrop: {
    flex: 1,
    alignItems: 'flex-end',
    paddingTop: 72,
    paddingRight: Spacing.three,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  menu: {
    minWidth: 180,
    borderRadius: Spacing.three,
    borderWidth: 1,
    padding: Spacing.one,
  },
  item: {
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
  },
  selectedText: {
    fontWeight: 700,
  },
});
