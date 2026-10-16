import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { ApiError } from "@/lib/api";
import {
  clearLocalSession,
  listTrustedDevices,
  removeTrustedDevice,
  signOutEverywhere,
  type TrustedDevice,
} from "@/lib/auth";

export default function DevicesScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [devices, setDevices] = useState<TrustedDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [confirm, setConfirm] = useState<TrustedDevice | "all" | null>(null);
  const handleError = useCallback(
    async (reason: unknown) => {
      if (reason instanceof ApiError && reason.status === 401) {
        await clearLocalSession();
        router.replace("/login");
      } else setError(true);
    },
    [router],
  );
  const load = useCallback(async () => {
    try {
      setDevices(await listTrustedDevices());
    } catch (reason) {
      await handleError(reason);
    } finally {
      setLoading(false);
    }
  }, [handleError]);
  useEffect(() => {
    let active = true;
    listTrustedDevices()
      .then((result) => {
        if (active) setDevices(result);
      })
      .catch((reason) => {
        if (active) void handleError(reason);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [handleError]);
  async function confirmAction() {
    if (!confirm || busy) return;
    setBusy(true);
    setError(false);
    try {
      if (confirm === "all") {
        await signOutEverywhere();
        router.replace("/login");
      } else {
        await removeTrustedDevice(confirm.id);
        if (confirm.current) {
          await clearLocalSession();
          router.replace("/login");
        } else
          setDevices((current) =>
            current.filter((device) => device.id !== confirm.id),
          );
      }
      setConfirm(null);
    } catch (reason) {
      await handleError(reason);
    } finally {
      setBusy(false);
    }
  }
  const date = (value: string) =>
    new Date(value).toLocaleDateString(
      i18n.language === "zh-Hant" ? "zh-HK" : "en-GB",
    );
  return (
    <Screen
      title={t("devices.title")}
      subtitle={t("devices.subtitle")}
      hasTabBar={false}
    >
      <Button
        label={t("common.back")}
        variant="secondary"
        onPress={() => router.back()}
        disabled={busy}
      />
      {loading ? (
        <ThemedText center accessibilityLiveRegion="polite">
          {t("auth.wait")}
        </ThemedText>
      ) : null}
      {error ? (
        <Card>
          <ThemedText themeColor="danger" accessibilityRole="alert">
            {t("devices.error")}
          </ThemedText>
          {!confirm ? (
            <Button
              label={t("devices.retry")}
              onPress={() => {
                setLoading(true);
                setError(false);
                void load();
              }}
              disabled={busy || loading}
            />
          ) : null}
        </Card>
      ) : null}
      {!loading && !error && devices.length === 0 ? (
        <ThemedText center>{t("devices.empty")}</ThemedText>
      ) : null}
      {devices.map((device, index) => (
        <Card key={device.id}>
          <ThemedText type="smallBold">
            {[
              (device.platform === 'web' ? device.browser : device.modelName) || t(device.platform === 'web' ? 'devices.browser' : 'devices.phone', { number: index + 1 }),
              device.operatingSystem,
            ].filter(Boolean).join(' · ')}
            {device.current ? " · " + t("devices.current") : ""}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t("devices.added", { date: date(device.createdAt) })}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {device.expiresAt
              ? t("devices.expires", { date: date(device.expiresAt) })
              : t("devices.noExpiry")}
          </ThemedText>
          <Button
            label={t("common.remove")}
            accessibilityLabel={t("devices.removeLabel", { number: index + 1 })}
            variant="secondary"
            onPress={() => {
              setError(false);
              setConfirm(device);
            }}
            disabled={busy || !!confirm}
          />
        </Card>
      ))}
      {confirm ? (
        <Card>
          <ThemedText type="smallBold" accessibilityLiveRegion="polite">
            {t(
              confirm === "all"
                ? "devices.confirmAll"
                : confirm.current
                  ? "devices.confirmCurrent"
                  : "devices.confirmRemove",
            )}
          </ThemedText>
          <Button
            label={busy ? t("auth.wait") : t("devices.confirm")}
            variant="danger"
            onPress={() => void confirmAction()}
            disabled={busy}
          />
          <Button
            label={t("common.cancel")}
            variant="secondary"
            onPress={() => {
              setConfirm(null);
              setError(false);
            }}
            disabled={busy}
          />
        </Card>
      ) : null}
      <Button
        label={t("devices.logoutAll")}
        variant="danger"
        onPress={() => {
          setError(false);
          setConfirm("all");
        }}
        disabled={busy || loading || !!confirm}
      />
    </Screen>
  );
}
