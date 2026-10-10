import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { checkPassword, PASSWORD_RULE_IDS } from '@/lib/validation';

type PasswordRulesProps = {
  password: string;
};

/** Live checklist that shows which password rules are met. Uses a tick or a circle, not only colour. */
export function PasswordRules({ password }: PasswordRulesProps) {
  const { t } = useTranslation();
  const results = checkPassword(password);

  return (
    <View style={styles.list}>
      <ThemedText type="smallBold">{t('register.rulesTitle')}</ThemedText>
      {PASSWORD_RULE_IDS.map((id) => {
        const met = results[id];
        return (
          <ThemedText key={id} type="small" themeColor={met ? 'accent' : 'textSecondary'}>
            {`${met ? '✓' : '○'}  ${t(`register.rules.${id}`)}`}
          </ThemedText>
        );
      })}
      <ThemedText type="small" themeColor="textSecondary">
        {t('register.tip')}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.one,
  },
});
