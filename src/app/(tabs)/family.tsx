import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ProgressBar } from '@/components/progress-bar';
import { Screen } from '@/components/screen';
import { SwitchRow } from '@/components/switch-row';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { weeklyPoints } from '@/lib/progress';
import { FAMILY_CODE_LENGTH, useAppState } from '@/state/app-state';
import { PRESET_MESSAGE_IDS } from '@/types/features';

export default function FamilyScreen() {
  const { t } = useTranslation();
  const { family, history, createFamily, joinFamily, leaveFamily, setSharePoints, sendEncouragement } =
    useAppState();

  const [mode, setMode] = useState<'create' | 'join' | null>(null);
  const [groupName, setGroupName] = useState('');
  const [code, setCode] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const group = family.group;

  function handleCreate() {
    setSubmitted(true);
    if (groupName.trim().length === 0) return;
    createFamily(groupName);
    setMode(null);
    setSubmitted(false);
    setGroupName('');
  }

  function handleJoin() {
    setSubmitted(true);
    if (!joinFamily(code)) return;
    setMode(null);
    setSubmitted(false);
    setCode('');
  }

  // ---------- not in a group yet ----------
  if (!group) {
    return (
      <Screen title={t('family.title')} subtitle={t('family.subtitle')}>
        <ThemedText type="smallBold" center>
          {t('family.startTitle')}
        </ThemedText>

        {mode === null ? (
          <>
            <Button label={t('family.create')} onPress={() => setMode('create')} />
            <Button label={t('family.join')} variant="secondary" onPress={() => setMode('join')} />
          </>
        ) : null}

        {mode === 'create' ? (
          <>
            <TextField
              label={t('family.groupName')}
              value={groupName}
              onChangeText={setGroupName}
              placeholder={t('family.groupNamePlaceholder')}
              maxLength={40}
              error={submitted && groupName.trim().length === 0 ? t('family.groupNameError') : undefined}
            />
            <Button label={t('family.createSubmit')} onPress={handleCreate} />
            <Button label={t('common.cancel')} variant="secondary" onPress={() => setMode(null)} />
          </>
        ) : null}

        {mode === 'join' ? (
          <>
            <TextField
              label={t('family.codeLabel')}
              value={code}
              onChangeText={(value) => setCode(value.toUpperCase())}
              placeholder={t('family.codePlaceholder')}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={FAMILY_CODE_LENGTH}
              error={submitted && code.trim().length !== FAMILY_CODE_LENGTH ? t('family.joinError') : undefined}
            />
            <ThemedText type="small" themeColor="textSecondary" center>
              {t('family.demoNote')}
            </ThemedText>
            <Button label={t('family.joinSubmit')} onPress={handleJoin} />
            <Button label={t('common.cancel')} variant="secondary" onPress={() => setMode(null)} />
          </>
        ) : null}
      </Screen>
    );
  }

  // ---------- in a group ----------
  const myPoints = weeklyPoints(history);
  const members = group.members.map((member) => ({
    ...member,
    name: member.isMe ? t('family.you') : member.name,
    points: member.isMe ? myPoints : member.points,
    visible: !member.isMe || family.sharePoints,
  }));
  const sorted = [...members].sort((a, b) => Number(b.visible) * b.points - Number(a.visible) * a.points);
  const groupTotal = members.reduce((total, member) => total + (member.visible ? member.points : 0), 0);

  return (
    <Screen title={group.name} subtitle={t('family.subtitle')}>
      <Card>
        <ThemedText type="smallBold">{t('family.yourCode', { code: group.code })}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {t('family.shareCode')}
        </ThemedText>
      </Card>

      <Card>
        <ThemedText type="smallBold">{t('family.challengeTitle')}</ThemedText>
        <ThemedText>{t('family.challengeText', { target: group.challengeTarget })}</ThemedText>
        <ProgressBar value={groupTotal} max={group.challengeTarget} label={t('family.challengeLabel')} />
        <ThemedText type="small" themeColor="textSecondary">
          {t('family.challengeProgress', { done: groupTotal, target: group.challengeTarget })}
        </ThemedText>
      </Card>

      <ThemedText type="smallBold" center>
        {t('family.leaderboard')}
      </ThemedText>
      {sorted.map((member, index) => (
        <Card key={member.id}>
          <View style={styles.memberRow}>
            <ThemedText type="smallBold" style={styles.rank}>{`${index + 1}.`}</ThemedText>
            <ThemedText style={styles.memberName}>{member.name}</ThemedText>
            <ThemedText type="smallBold">
              {member.visible ? t('family.points', { n: member.points }) : t('family.hidden')}
            </ThemedText>
          </View>
        </Card>
      ))}

      <Card>
        <ThemedText type="smallBold">{t('family.privacyTitle')}</ThemedText>
        <SwitchRow
          label={t('family.shareToggle')}
          help={t('family.shareHelp')}
          value={family.sharePoints}
          onValueChange={setSharePoints}
        />
      </Card>

      <ThemedText type="smallBold" center>
        {t('family.sendTitle')}
      </ThemedText>
      {PRESET_MESSAGE_IDS.map((id) => (
        <Button
          key={id}
          label={t(`family.messages.${id}`)}
          variant="secondary"
          onPress={() => sendEncouragement(id)}
        />
      ))}

      <ThemedText type="smallBold" center>
        {t('family.sentTitle')}
      </ThemedText>
      {family.messages.length === 0 ? (
        <ThemedText type="small" themeColor="textSecondary" center>
          {t('family.noMessages')}
        </ThemedText>
      ) : (
        family.messages.slice(0, 5).map((message) => (
          <Card key={message.id}>
            <ThemedText>{t(`family.messages.${message.presetId}`)}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {message.date}
            </ThemedText>
          </Card>
        ))
      )}

      <Button label={t('family.leave')} variant="danger" onPress={leaveFamily} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  rank: {
    minWidth: 28,
  },
  memberName: {
    flex: 1,
  },
});
