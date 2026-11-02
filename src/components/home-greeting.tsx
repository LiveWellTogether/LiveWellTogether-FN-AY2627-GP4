import { greetingPeriod } from "@/lib/greeting";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAppState } from "@/state/app-state";
import { useWellness } from "@/state/wellness-state";
import { useTheme } from "@/hooks/use-theme";
import { DashText } from "./dash-text";

export function HomeGreeting() {
  const { t } = useTranslation();
  const { profile } = useAppState();
  const { preferences } = useWellness();
  const theme = useTheme();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const name = profile.displayName?.trim();
  return (
    <DashText size={14} weight="700" color={theme.text}>
      {t("accountUi." + greetingPeriod(now, preferences.timeZone))}
      {name ? `, ${name}.` : "."}
    </DashText>
  );
}
