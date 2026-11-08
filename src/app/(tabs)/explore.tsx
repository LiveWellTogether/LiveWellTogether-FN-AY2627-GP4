import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Screen } from "@/components/screen";
import { SegmentedControl } from "@/components/segmented-control";
import { ProgressContent } from "@/components/progress-content";
import { RecipesList } from "@/components/recipes-list";
import { TogetherView } from "@/components/together-view";
import { CareView } from "@/components/care-view";
import { AiHistory } from "@/components/ai-history";
import { dashboardColors } from "@/constants/dashboard-theme";
import { useAppState } from "@/state/app-state";

const SECTIONS = ["progress", "recipes", "together", "ai"] as const;
type Section = (typeof SECTIONS)[number];

/** Explore tab: progress over time, healthy recipes, Together groups and past AI reports. */
export default function ExploreScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { settings } = useAppState();
  const colors = dashboardColors(settings);
  const params = useLocalSearchParams<{ section?: string }>();
  const section: Section = SECTIONS.includes(params.section as Section)
    ? (params.section as Section)
    : "progress";
  return (
    <Screen title={t("explore.title")}>
      <SegmentedControl
        options={SECTIONS.map((value) => ({
          value,
          label: t("explore." + value),
        }))}
        value={section}
        onChange={(next) => router.setParams({ section: next })}
        accessibilityLabel={t("explore.sections")}
        colors={{
          card: colors.soft,
          border: colors.border,
          text: colors.text,
          textSecondary: colors.textSecondary,
          selected: colors.card,
        }}
      />
      {section === "progress" ? <ProgressContent /> : null}
      {section === "recipes" ? <RecipesList /> : null}
      {section === "together" ? (
        <>
          <CareView />
          <TogetherView />
        </>
      ) : null}
      {section === "ai" ? <AiHistory /> : null}
    </Screen>
  );
}
