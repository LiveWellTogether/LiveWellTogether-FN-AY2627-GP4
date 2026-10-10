import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/badge';
import { Card } from '@/components/card';
import { ChoiceChips } from '@/components/choice-chips';
import { Screen } from '@/components/screen';
import { SwitchRow } from '@/components/switch-row';
import { ThemedText } from '@/components/themed-text';
import { ACTIVITY_LEVEL_CHOICES } from '@/constants/profile-options';
import { ACTIVITIES } from '@/data/activities';
import { useAppState } from '@/state/app-state';

export default function MoveScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { profile, settings, activityLog } = useAppState();

  // Start with a level that suits the user's exercise preference (feature F5).
  const [level, setLevel] = useState<string[]>([profile.exercise === 'any' ? 'medium' : 'gentle']);
  const [chairOnly, setChairOnly] = useState(profile.exercise === 'seated');

  const results = ACTIVITIES.filter(
    (activity) => activity.level === level[0] && (!chairOnly || activity.chairBased),
  );
  const minutesToday = activityLog.reduce((total, entry) => total + entry.minutes, 0);

  return (
    <Screen title={t('move.title')} subtitle={t('move.subtitle', { minutes: minutesToday })}>
      {/* Simple mode hides the controls. The list already matches the user's preference. */}
      {settings.simpleMode ? null : (
        <>
          <ThemedText type="smallBold" center>
            {t('move.level')}
          </ThemedText>
          <ChoiceChips choices={ACTIVITY_LEVEL_CHOICES} selected={level} onChange={setLevel} />
          <SwitchRow label={t('move.chairOnly')} value={chairOnly} onValueChange={setChairOnly} />
        </>
      )}

      {results.length === 0 ? (
        <Card>
          <ThemedText center>{t('move.empty')}</ThemedText>
        </Card>
      ) : null}

      {results.map((activity) => {
        const name = t(`activities.${activity.id}.name`);
        const line = t('move.line', {
          minutes: activity.minutes,
          description: t(`activities.${activity.id}.description`),
        });
        return (
          <Card
            key={activity.id}
            accessibilityLabel={`${name}, ${line}`}
            onPress={() => router.push({ pathname: '/activity/[id]', params: { id: activity.id } })}>
            <ThemedText type="smallBold">{name}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {line}
            </ThemedText>
            {activity.chairBased ? <Badge label={t('move.chairBadge')} tone="accent" /> : null}
          </Card>
        );
      })}

      <ThemedText type="small" themeColor="textSecondary" center>
        {t('move.safety')}
      </ThemedText>
    </Screen>
  );
}
