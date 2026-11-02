import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Share, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import { DashText } from "@/components/dash-text";
import { SwitchRow } from "@/components/switch-row";
import { TextField } from "@/components/text-field";
import { WellnessIcon } from "@/components/wellness-icon";
import { dashboardColors, type DashboardColors } from "@/constants/dashboard-theme";
import { api, ApiError } from "@/lib/api";
import { useAppState } from "@/state/app-state";
import { useWellness } from "@/state/wellness-state";

type Member = {
  isMe: boolean;
  displayName: string | null;
  /** The member chose to show their streak (opt-in). Hidden streaks come back as null. */
  shareStreak: boolean;
  streak: number | null;
  checkedInToday: boolean | null;
};
type GroupCheer = { fromMe: boolean; displayName: string | null; message: string; createdAt: string };
type Group = {
  id: string;
  name: string;
  code: string;
  isOwner: boolean;
  members: Member[];
  cheers?: GroupCheer[];
};

/** The only messages that can be sent (the API checks the same list). */
const CHEERS = ["great_job", "keep_going", "cheers", "lets_walk", "proud"] as const;

/**
 * Together: small groups of friends or family who cheer each other on with check-in streaks.
 * Only display names are shared by default; a streak only if its owner turns sharing on (DV-53).
 * Messages come from a fixed list. Health records are never shared.
 */
export function TogetherView() {
  const { t } = useTranslation();
  const router = useRouter();
  const { settings, profile } = useAppState();
  const { accountId, day } = useWellness();
  const colors = dashboardColors(settings);
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const changed = day?.metrics.map((m) => m.updatedAt).join(",");

  const load = useCallback(async () => {
    if (!accountId) return;
    try {
      setGroups(await api<Group[]>("/groups", { auth: true, accountId }));
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, [accountId]);

  // Reload when the account changes or today's check-in changes (it updates the streaks).
  useEffect(() => {
    if (!accountId) return;
    let active = true;
    api<Group[]>("/groups", { auth: true, accountId })
      .then((list) => {
        if (!active) return;
        setGroups(list);
        setLoadError(false);
      })
      .catch(() => active && setLoadError(true));
    return () => {
      active = false;
    };
  }, [accountId, changed]);

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      setMessage({ text: success, error: false });
      await load();
      return true;
    } catch (reason) {
      const status = reason instanceof ApiError ? reason.status : 0;
      setMessage({
        text: t(
          status === 404
            ? "together.errors.noGroup"
            : status === 400
              ? "together.errors.limit"
              : status === 429
                ? (reason as ApiError).body && ((reason as ApiError).body as { code?: string }).code === "cheerLimit"
                  ? "together.errors.cheerLimit"
                  : "together.errors.tooMany"
                : "together.errors.network",
        ),
        error: true,
      });
      return false;
    } finally {
      setBusy(false);
    }
  }

  const create = () =>
    run(
      () =>
        api("/groups", { method: "POST", auth: true, accountId: accountId ?? undefined, body: { name } }),
      t("together.created"),
    ).then((ok) => ok && setName(""));
  const join = () =>
    run(
      () =>
        api("/groups/join", {
          method: "POST",
          auth: true,
          accountId: accountId ?? undefined,
          body: { code },
        }),
      t("together.joined"),
    ).then((ok) => ok && setCode(""));
  const leave = (group: Group) =>
    run(
      () =>
        api(`/groups/${group.id}/members/me`, {
          method: "DELETE",
          auth: true,
          accountId: accountId ?? undefined,
        }),
      t("together.left", { name: group.name }),
    );

  const setShare = (group: Group, shareStreak: boolean) =>
    run(
      () =>
        api(`/groups/${group.id}/members/me`, {
          method: "PUT",
          auth: true,
          accountId: accountId ?? undefined,
          body: { shareStreak },
        }),
      t(shareStreak ? "together.sharingOn" : "together.sharingOff"),
    );
  const cheer = (group: Group, key: string) =>
    run(
      () =>
        api(`/groups/${group.id}/cheers`, {
          method: "POST",
          auth: true,
          accountId: accountId ?? undefined,
          body: { message: key },
        }),
      t("together.cheerSent"),
    );

  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <WellnessIcon name="shield" size={20} color={colors.steps} />
        <DashText size={13} color={colors.textSecondary} style={{ flex: 1 }}>
          {t("together.privacy")}
        </DashText>
      </View>
      {!profile.displayName ? (
        <Pressable accessibilityRole="button" onPress={() => router.push("/profile-edit")}>
          <DashText size={13} weight="700" color={colors.steps}>
            {t("together.addName")}
          </DashText>
        </Pressable>
      ) : null}

      {message ? (
        <DashText
          size={14}
          weight="700"
          color={message.error ? "#C0392B" : colors.steps}
          accessibilityLiveRegion="polite"
        >
          {message.text}
        </DashText>
      ) : null}

      {groups === null && !loadError ? <ActivityIndicator /> : null}
      {loadError ? (
        <View style={{ gap: 8 }}>
          <DashText size={14} color={colors.textSecondary}>
            {t("together.errors.network")}
          </DashText>
          <Button label={t("recipesUi.retry")} onPress={() => void load()} />
        </View>
      ) : null}
      {groups?.length === 0 ? (
        <DashText size={14} color={colors.textSecondary}>
          {t("together.empty")}
        </DashText>
      ) : null}
      {groups?.map((group) => (
        <GroupCard
          key={group.id}
          group={group}
          colors={colors}
          busy={busy}
          onLeave={() => void leave(group)}
          onShare={(value) => void setShare(group, value)}
          onCheer={(key) => void cheer(group, key)}
        />
      ))}

      <View
        style={{
          gap: 10,
          padding: 16,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.card,
        }}
      >
        <DashText size={16} weight="800" color={colors.text} accessibilityRole="header">
          {t("together.joinTitle")}
        </DashText>
        <TextField
          label={t("together.code")}
          value={code}
          onChangeText={(v) => setCode(v.toUpperCase())}
          placeholder="ABC234"
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={12}
        />
        <Button label={t("together.join")} onPress={() => void join()} disabled={busy || code.trim().length < 4} />
      </View>

      <View
        style={{
          gap: 10,
          padding: 16,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.card,
        }}
      >
        <DashText size={16} weight="800" color={colors.text} accessibilityRole="header">
          {t("together.createTitle")}
        </DashText>
        <TextField
          label={t("together.name")}
          value={name}
          onChangeText={setName}
          placeholder={t("together.nameHint")}
          maxLength={40}
        />
        <Button
          variant="secondary"
          label={t("together.create")}
          onPress={() => void create()}
          disabled={busy || !name.trim()}
        />
      </View>
    </View>
  );
}

function GroupCard({
  group,
  colors,
  busy,
  onLeave,
  onShare,
  onCheer,
}: {
  group: Group;
  colors: DashboardColors;
  busy: boolean;
  onLeave: () => void;
  onShare: (shareStreak: boolean) => void;
  onCheer: (key: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const me = group.members.find((m) => m.isMe);
  const when = (iso: string) =>
    new Date(iso).toLocaleString(i18n.language, { weekday: "short", hour: "2-digit", minute: "2-digit" });
  // Leaving needs a second tap instead of a browser dialog.
  const [confirm, setConfirm] = useState(false);
  const checkedIn = group.members.filter((m) => m.checkedInToday).length;
  const share = () =>
    void Share.share({ message: t("together.shareMessage", { name: group.name, code: group.code }) }).catch(
      () => undefined,
    );
  return (
    <View
      style={{
        gap: 12,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <WellnessIcon name="people" size={22} color={colors.steps} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <DashText size={17} weight="800" color={colors.text}>
            {group.name}
          </DashText>
          <DashText size={12} color={colors.textSecondary}>
            {t("together.checkedIn", { done: checkedIn, total: group.members.length })}
          </DashText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("together.share", { code: group.code })}
          onPress={share}
          style={{
            paddingHorizontal: 12,
            minHeight: 40,
            borderRadius: 20,
            justifyContent: "center",
            backgroundColor: colors.soft,
          }}
        >
          <DashText size={14} weight="800" color={colors.steps}>
            {group.code}
          </DashText>
        </Pressable>
      </View>
      {group.members.map((member, index) => (
        <View
          key={index}
          accessible
          accessibilityLabel={`${member.isMe ? t("together.you") : (member.displayName ?? t("together.member"))}, ${member.streak === null ? t("together.hidden") : t("smallGoals.streak", { count: member.streak })}${member.checkedInToday ? ", " + t("together.today") : ""}`}
          style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
        >
          <DashText size={13} weight="800" color={colors.textSecondary} style={{ width: 20 }}>
            {index + 1}
          </DashText>
          <DashText size={14} weight={member.isMe ? "800" : "600"} color={colors.text} style={{ flex: 1 }}>
            {member.displayName ?? t("together.member")}
            {member.isMe ? ` (${t("together.you")})` : ""}
          </DashText>
          {member.checkedInToday ? <WellnessIcon name="check" size={16} color={colors.steps} /> : null}
          {member.streak === null ? (
            <DashText size={12} color={colors.textSecondary}>
              {t("together.hidden")}
            </DashText>
          ) : (
            <>
              <WellnessIcon name="flame" size={16} color={colors.kcal} />
              <DashText size={14} weight="800" color={colors.text}>
                {member.streak}
              </DashText>
            </>
          )}
        </View>
      ))}
      {me ? (
        <SwitchRow
          label={t("together.shareMine")}
          help={t("together.shareHelp")}
          value={me.shareStreak}
          onValueChange={(value) => !busy && onShare(value)}
        />
      ) : null}
      <DashText size={14} weight="800" color={colors.text}>
        {t("together.cheerTitle")}
      </DashText>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {CHEERS.map((key) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            disabled={busy}
            onPress={() => onCheer(key)}
            style={({ pressed }) => ({
              paddingHorizontal: 12,
              minHeight: 40,
              borderRadius: 20,
              justifyContent: "center",
              backgroundColor: colors.soft,
              opacity: pressed || busy ? 0.6 : 1,
            })}
          >
            <DashText size={13} weight="700" color={colors.text}>
              {t("family.messages." + key)}
            </DashText>
          </Pressable>
        ))}
      </View>
      {group.cheers?.length ? (
        <View style={{ gap: 6 }}>
          {group.cheers.map((item, index) => (
            <DashText key={index} size={13} color={colors.textSecondary}>
              <DashText size={13} weight="700" color={colors.text}>
                {item.fromMe ? t("together.you") : (item.displayName ?? t("together.member"))}
              </DashText>
              {": " + t("family.messages." + item.message) + " · " + when(item.createdAt)}
            </DashText>
          ))}
        </View>
      ) : (
        <DashText size={13} color={colors.textSecondary}>
          {t("together.noCheers")}
        </DashText>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={() => (confirm ? onLeave() : setConfirm(true))}
        style={{ alignSelf: "flex-start", minHeight: 40, justifyContent: "center" }}
      >
        <DashText size={13} weight="700" color={confirm ? "#C0392B" : colors.textSecondary}>
          {confirm ? t("together.leaveConfirm") : t("together.leave")}
        </DashText>
      </Pressable>
    </View>
  );
}
