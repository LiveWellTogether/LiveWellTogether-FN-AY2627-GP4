import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AccessibilitySwitches } from '@/components/accessibility-switches';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { LanguagePicker } from '@/components/language-picker';
import { LegalModal } from '@/components/legal-modal';
import { Screen } from '@/components/screen';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import type { LegalKind } from '@/content/legal';
import { endSession } from '@/lib/session';
import { useAppState } from '@/state/app-state';
import { needsParent } from '@/types/profile';

export default function MeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { profile, exportData, resetAll } = useAppState();
  const [exportText, setExportText] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [legalKind, setLegalKind] = useState<LegalKind | null>(null);

  async function handleLogout() {
    await endSession();
    router.replace('/login');
  }

  function handleDelete() {
    // TODO(api): call DELETE /api/me before clearing local data.
    resetAll();
    router.replace('/login');
  }

  return (
    <Screen title={t('me.title')} subtitle={t('me.subtitle')}>
      <Card>
        <ThemedText type="smallBold">{t('me.profile')}</ThemedText>
        <ThemedText>
          {t('me.ageLine', { value: t(`options.age.${profile.ageGroup}`) })}
        </ThemedText>
        <ThemedText>
          {t('me.budgetLine', { value: t(`options.budget.${profile.budget}`) })}
        </ThemedText>
        <ThemedText>
          {t('me.exerciseLine', { value: t(`options.exercise.${profile.exercise}`) })}
        </ThemedText>
      </Card>

      <Button label={t('home.viewProgress')} onPress={() => router.push('/progress')} />
      <Button label={t('me.editProfile')} variant="secondary" onPress={() => router.push('/profile-edit')} />
      <Button label={t('me.reminders')} variant="secondary" onPress={() => router.push('/reminders')} />

      {needsParent(profile.ageGroup) ? (
        <Card>
          <ThemedText type="smallBold">{t('me.parentTitle')}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t('me.parentText')}
          </ThemedText>
        </Card>
      ) : null}

      <ThemedText type="smallBold" center>
        {t('me.accessibility')}
      </ThemedText>
      <AccessibilitySwitches />

      <LanguagePicker />

      <ThemedText type="smallBold" center>
        {t('me.privacy')}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary" center>
        {t('me.privacyText')}
      </ThemedText>
      <TextLink label={t('legal.terms')} onPress={() => setLegalKind('terms')} />
      <TextLink label={t('legal.privacy')} onPress={() => setLegalKind('privacy')} />

      <Button
        label={exportText ? t('me.hideExport') : t('me.export')}
        variant="secondary"
        onPress={() => setExportText(exportText ? null : JSON.stringify(exportData(), null, 2))}
      />
      {exportText ? (
        <Card>
          <ThemedText type="code" selectable>
            {exportText}
          </ThemedText>
        </Card>
      ) : null}

      {confirmingDelete ? (
        <Card>
          <ThemedText type="smallBold" themeColor="danger" center>
            {t('me.deleteConfirm')}
          </ThemedText>
          <Button label={t('me.deleteYes')} variant="danger" onPress={handleDelete} />
          <Button
            label={t('common.cancel')}
            variant="secondary"
            onPress={() => setConfirmingDelete(false)}
          />
        </Card>
      ) : (
        <Button
          label={t('me.deleteAccount')}
          variant="danger"
          onPress={() => setConfirmingDelete(true)}
        />
      )}

      <Button label={t('me.logout')} variant="secondary" onPress={() => void handleLogout()} />

      <ThemedText type="small" themeColor="textSecondary" center>
        {t('me.medicalNote')}
      </ThemedText>

      <LegalModal kind={legalKind} onClose={() => setLegalKind(null)} />
    </Screen>
  );
}
