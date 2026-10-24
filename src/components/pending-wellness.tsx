import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ThemedText } from "@/components/themed-text";
import { useWellness } from "@/state/wellness-state";
export function PendingWellness() {
  const { accountId } = useWellness();
  return <PendingWellnessReview key={accountId ?? "signed-out"} />;
}
function PendingWellnessReview() {
  const { t } = useTranslation();
  const { pending, pendingDrafts, refresh, discardPending } = useWellness();
  const [review, setReview] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  if (!pending) return null;
  async function discard() {
    setBusy(true);
    setError(false);
    try {
      await discardPending(
        confirm === "all" ? undefined : (confirm ?? undefined),
      );
      setConfirm(null);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card>
      <ThemedText accessibilityLiveRegion="polite">
        {t("wellness.pendingCount", { count: pending })}
      </ThemedText>
      <ThemedText type="small">{t("wellness.autoSync")}</ThemedText>
      <Button
        label={t("wellness.retrySync")}
        onPress={() => {
          void refresh();
        }}
        disabled={busy}
      />
      <Button
        label={t("wellness.reviewPending")}
        variant="secondary"
        onPress={() => setReview(!review)}
        disabled={busy}
      />
      {review ? (
        <>
          {pendingDrafts.map((draft, index) => (
            <ThemedText key={index} type="small">
              {draft.date}:{" "}
              {draft.metrics
                .map((m) => t("wellness.metric." + m.type) + ": " + m.value)
                .join(" · ")}
              {draft.clearWeight
                ? " · " + t("wellness.clearWeightPending")
                : ""}
            </ThemedText>
          ))}
          {[...new Set(pendingDrafts.map((draft) => draft.date))].map(
            (date) => (
              <Button
                key={date}
                label={t("wellness.useServerDate", { date })}
                variant="secondary"
                onPress={() => setConfirm(date)}
                disabled={busy}
              />
            ),
          )}
          <Button
            label={t("wellness.discardPending")}
            variant="secondary"
            onPress={() => setConfirm("all")}
            disabled={busy}
          />
        </>
      ) : null}
      {confirm ? (
        <>
          <ThemedText>
            {confirm === "all"
              ? t("wellness.discardConfirm")
              : t("wellness.discardDateConfirm", { date: confirm })}
          </ThemedText>
          <Button
            label={t("wellness.confirm")}
            variant="danger"
            onPress={() => void discard()}
            disabled={busy}
          />
          <Button
            label={t("common.cancel")}
            variant="secondary"
            onPress={() => setConfirm(null)}
            disabled={busy}
          />
        </>
      ) : null}
      {error ? (
        <ThemedText themeColor="danger">{t("wellness.saveError")}</ThemedText>
      ) : null}
    </Card>
  );
}
