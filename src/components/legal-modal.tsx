import { useTranslation } from 'react-i18next';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { LEGAL, type LegalKind } from '@/content/legal';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import type { LanguageCode } from '@/i18n';

type LegalModalProps = {
  /** Which document to show. null = closed. */
  kind: LegalKind | null;
  onClose: () => void;
};

/** Full-screen pop-up that shows the Terms of Use or the Privacy Policy. */
export function LegalModal({ kind, onClose }: LegalModalProps) {
  const { t, i18n } = useTranslation();
  const language: LanguageCode = i18n.language === 'zh-Hant' ? 'zh-Hant' : 'en';
  const doc = kind ? LEGAL[language][kind] : null;

  return (
    <Modal
      visible={kind !== null}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <ThemedView style={styles.root}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.content}>
            {doc ? (
              <>
                <ThemedText type="subtitle" center accessibilityRole="header">
                  {doc.title}
                </ThemedText>
                {doc.sections.map((section) => (
                  <View key={section.heading} style={styles.section}>
                    <ThemedText type="smallBold" accessibilityRole="header">
                      {section.heading}
                    </ThemedText>
                    {section.paragraphs.map((paragraph) => (
                      <ThemedText key={paragraph} type="small">
                        {paragraph}
                      </ThemedText>
                    ))}
                  </View>
                ))}
              </>
            ) : null}
            <Button label={t('legal.close')} onPress={onClose} />
          </ScrollView>
        </SafeAreaView>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  content: {
    gap: Spacing.three,
    padding: Spacing.four,
  },
  section: {
    gap: Spacing.one,
  },
});
