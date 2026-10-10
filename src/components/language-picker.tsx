import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ChoiceChips } from '@/components/choice-chips';
import { ThemedText } from '@/components/themed-text';
import { LANGUAGE_CHOICES } from '@/constants/profile-options';
import { Spacing } from '@/constants/theme';
import { setLanguage, type LanguageCode } from '@/i18n';

export function LanguagePicker() {
  const { t, i18n } = useTranslation();

  return (
    <View style={styles.wrapper}>
      <ThemedText type="smallBold" center>
        {t('language.title')}
      </ThemedText>
      <ChoiceChips
        choices={LANGUAGE_CHOICES}
        selected={[i18n.language]}
        onChange={([code]) => void setLanguage(code as LanguageCode)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.two,
  },
});
