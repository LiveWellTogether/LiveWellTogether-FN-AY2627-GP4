import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { SwitchRow } from '@/components/switch-row';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/state/app-state';

/** The four accessibility switches. Used in Me and in the quick menu on the entry screens. */
export function AccessibilitySwitches() {
  const { t } = useTranslation();
  const { settings, updateSettings } = useAppState();

  return (
    <View style={{ gap: Spacing.three }}>
      <SwitchRow
        label={t('me.simpleMode')}
        help={t('me.simpleHelp')}
        value={settings.simpleMode}
        onValueChange={(value) => updateSettings({ simpleMode: value })}
      />
      <SwitchRow
        label={t('me.largeText')}
        value={settings.largeText}
        onValueChange={(value) => updateSettings({ largeText: value })}
      />
      <SwitchRow
        label={t('me.highContrast')}
        value={settings.highContrast}
        onValueChange={(value) => updateSettings({ highContrast: value })}
      />
      <SwitchRow
        label={t('me.colorBlind')}
        help={t('me.colorBlindHelp')}
        value={settings.colorBlind}
        onValueChange={(value) => updateSettings({ colorBlind: value })}
      />
    </View>
  );
}
