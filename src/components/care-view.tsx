import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Share, View } from "react-native";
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

type CareInvite = { code: string; share: boolean; expiresAt: string };
type CareLink = {
  id: string;
  since: string;
  iShare: boolean;
  partner: { displayName: string | null; shares: boolean; checkedInToday: boolean | null; streak: number | null };
  cheers: { fromMe: boolean; message: string; createdAt: string }[];
};
type Overview = { invites: CareInvite[]; links: CareLink[] };

/** The only messages that can be sent (the API checks the same list). */
const CHEERS = ["great_job", "keep_going", "cheers", "lets_walk", "proud"] as const;

const ERRORS: Record<string, string> = {
  inviteNotFound: "care.errors.notFound",
  ownInvite: "care.errors.own",
  careLimit: "care.errors.limit",
  inviteLimit: "care.errors.inviteLimit",
  cheerLimit: "together.errors.cheerLimit",
};

/**
 * Family care: link with one family member or friend and look out for each other. Each person
 * chooses whether the other may see their check-in status and streak; health values are never shared.
 */
export function CareView() {
  const { t } = useTranslation();
  const { settings } = useAppState();
  const { accountId, day } = useWellness();
  const colors = dashboardColors(settings);
  const [data, setData] = useState<Overview | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [code, setCode] = useState("");
  const [shareOnInvite, setShareOnInvite] = useState(true);
  const [shareOnAccept, setShareOnAccept] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const changed = day?.metrics.map((m) => m.updatedAt).join(",");
  const auth = { auth: true, accountId: accountId ?? undefined } as const;

  const load = useCallback(async () => {
    if (!accountId) return;
    try {
      setData(await api<Overview>("/care", { auth: true, accountId }));
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, [accountId]);

  // Reload when the account changes or today's check-in changes.
  useEffect(() => {
    if (!accountId) return;
    let active = true;
    api<Overview>("/care", { auth: true, accountId })
      .then((overview) => {
        if (!active) return;
        setData(overview);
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
      const body = reason instanceof ApiError ? (reason.body as { code?: string } | undefined) : undefined;
      const key = body?.code && ERRORS[body.code] ? ERRORS[body.code] : reason instanceof ApiError && reason.status === 404 ? "care.errors.notFound" : "together.errors.network";
      setMessage({ text: t(key), error: true });
      return false;
    } finally {
      setBusy(false);
    }
  }

  const invite = () => run(() => api("/care/invites", { ...auth, method: "POST", body: { share: shareOnInvite } }), t("care.inviteCreated"));
  const cancel = (item: CareInvite) =>
    run(() => api(`/care/invites/${item.code}`, { ...auth, method: "DELETE" }), t("care.inviteCancelled"));
  const accept = () =>
    run(() => api("/care/accept", { ...auth, method: "POST", body: { code, share: shareOnAccept } }), t("care.linked")).then(
      (ok) => ok && setCode(""),
    );
  const setShare = (link: CareLink, share: boolean) =>
    run(() => api(`/care/links/${link.id}/share`, { ...auth, method: "PUT", body: { share } }), t(share ? "together.sharingOn" : "together.sharingOff"));
  const cheer = (link: CareLink, key: string) =>
    run(() => api(`/care/links/${link.id}/cheers`, { ...auth, method: "POST", body: { message: key } }), t("together.cheerSent"));
  const remove = (link: CareLink) => run(() => api(`/care/links/${link.id}`, { ...auth, method: "DELETE" }), t("care.removed"));

  const box = { gap: 10, padding: 16, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card } as const;

  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 6 }}>
        <DashText size={18} weight="800" color={colors.text} accessibilityRole="header">
          {t("care.title")}
        </DashText>
        <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
          <WellnessIcon name="shield" size={20} color={colors.steps} />
          <DashText size={13} color={colors.textSecondary} style={{ flex: 1 }}>
            {t("care.privacy")}
          </DashText>
        </View>
      </View>

      {message ? (
        <DashText size={14} weight="700" color={message.error ? "#C0392B" : colors.steps} accessibilityLiveRegion="polite">
          {message.text}
        </DashText>
      ) : null}
      {data === null && !loadError ? <ActivityIndicator /> : null}
      {loadError ? (
        <View style={{ gap: 8 }}>
          <DashText size={14} color={colors.textSecondary}>
            {t("together.errors.network")}
          </DashText>
          <Button label={t("recipesUi.retry")} onPress={() => void load()} />
        </View>
      ) : null}

      {data?.links.map((link) => (
        <LinkCard
          key={link.id}
          link={link}
          colors={colors}
          busy={busy}
          onShare={(value) => void setShare(link, value)}
          onCheer={(key) => void cheer(link, key)}
          onRemove={() => void remove(link)}
        />
      ))}

      <View style={box}>
        <DashText size={16} weight="800" color={colors.text} accessibilityRole="header">
          {t("care.inviteTitle")}
        </DashText>
        <SwitchRow label={t("care.shareMine")} help={t("care.shareHelp")} value={shareOnInvite} onValueChange={setShareOnInvite} />
        <Button label={t("care.createCode")} onPress={() => void invite()} disabled={busy} />
        {data?.invites.map((item) => (
          <InviteRow key={item.code} invite={item} colors={colors} busy={busy} onCancel={() => void cancel(item)} />
        ))}
      </View>

      <View style={box}>
        <DashText size={16} weight="800" color={colors.text} accessibilityRole="header">
          {t("care.acceptTitle")}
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
        <SwitchRow label={t("care.shareMine")} help={t("care.shareHelp")} value={shareOnAccept} onValueChange={setShareOnAccept} />
        <Button variant="secondary" label={t("care.accept")} onPress={() => void accept()} disabled={busy || code.trim().length < 4} />
      </View>
    </View>
  );
}

function InviteRow({ invite, colors, busy, onCancel }: { invite: CareInvite; colors: DashboardColors; busy: boolean; onCancel: () => void }) {
  const { t, i18n } = useTranslation();
  const until = new Date(invite.expiresAt).toLocaleString(i18n.language, { weekday: "short", hour: "2-digit", minute: "2-digit" });
  const share = () => void Share.share({ message: t("care.shareMessage", { code: invite.code }) }).catch(() => undefined);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("together.share", { code: invite.code })}
        onPress={share}
        style={{ paddingHorizontal: 14, minHeight: 44, borderRadius: 22, justifyContent: "center", backgroundColor: colors.soft }}
      >
        <DashText size={18} weight="800" color={colors.steps}>
          {invite.code}
        </DashText>
      </Pressable>
      <DashText size={12} color={colors.textSecondary} style={{ flex: 1, minWidth: 120 }}>
        {t("care.validUntil", { time: until })}
      </DashText>
      <Pressable accessibilityRole="button" disabled={busy} onPress={onCancel} style={{ minHeight: 44, justifyContent: "center" }}>
        <DashText size={13} weight="700" color={colors.textSecondary}>
          {t("care.cancelCode")}
        </DashText>
      </Pressable>
    </View>
  );
}

function LinkCard({
  link,
  colors,
  busy,
  onShare,
  onCheer,
  onRemove,
}: {
  link: CareLink;
  colors: DashboardColors;
  busy: boolean;
  onShare: (share: boolean) => void;
  onCheer: (key: string) => void;
  onRemove: () => void;
}) {
  const { t, i18n } = useTranslation();
  // Removing needs a second tap instead of a browser dialog.
  const [confirm, setConfirm] = useState(false);
  const name = link.partner.displayName ?? t("care.someone");
  const when = (iso: string) => new Date(iso).toLocaleString(i18n.language, { weekday: "short", hour: "2-digit", minute: "2-digit" });
  const status = !link.partner.shares
    ? t("care.notSharing")
    : link.partner.checkedInToday
      ? t("care.checkedIn")
      : t("care.notYet");
  return (
    <View style={{ gap: 12, padding: 16, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card }}>
      <View
        accessible
        accessibilityLabel={`${name}, ${status}${link.partner.streak !== null ? ", " + t("smallGoals.streak", { count: link.partner.streak }) : ""}`}
        style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
      >
        <WellnessIcon name="people" size={22} color={colors.steps} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <DashText size={17} weight="800" color={colors.text}>
            {name}
          </DashText>
          <DashText size={13} color={link.partner.checkedInToday ? colors.steps : colors.textSecondary}>
            {status}
          </DashText>
        </View>
        {link.partner.streak !== null ? (
          <>
            <WellnessIcon name="flame" size={18} color={colors.kcal} />
            <DashText size={16} weight="800" color={colors.text}>
              {link.partner.streak}
            </DashText>
          </>
        ) : null}
      </View>
      <SwitchRow label={t("care.shareWith", { name })} help={t("care.shareHelp")} value={link.iShare} onValueChange={(value) => !busy && onShare(value)} />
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
      {link.cheers.length ? (
        <View style={{ gap: 6 }}>
          {link.cheers.map((item, index) => (
            <DashText key={index} size={13} color={colors.textSecondary}>
              <DashText size={13} weight="700" color={colors.text}>
                {item.fromMe ? t("together.you") : name}
              </DashText>
              {": " + t("family.messages." + item.message) + " · " + when(item.createdAt)}
            </DashText>
          ))}
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={() => (confirm ? onRemove() : setConfirm(true))}
        style={{ alignSelf: "flex-start", minHeight: 40, justifyContent: "center" }}
      >
        <DashText size={13} weight="700" color={confirm ? "#C0392B" : colors.textSecondary}>
          {confirm ? t("care.removeConfirm") : t("care.remove")}
        </DashText>
      </Pressable>
    </View>
  );
}
