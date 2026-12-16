/// <reference types="jest" />
import { fireEvent, render, screen } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AiHistory } from "@/components/ai-history";
import { QuickCheckIn } from "@/components/quick-check-in";
import { emptyDay } from "@/lib/wellness-model";

import { WellnessProvider, useWellness } from "@/state/wellness-state";

const mockStatus = jest.fn();
const mockReports = jest.fn();
const mockPush = jest.fn();
const mockUpload = jest.fn();

jest.mock("@/lib/ai", () => ({
  getAiStatus: () => mockStatus(),
  listAiReports: () => mockReports(),
  reportPeriod: () => "Last week",
}));
jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("@/state/app-state", () => ({
  useAppState: () => ({ profile: {}, settings: {} }),
}));
jest.mock("@/lib/tokens", () => ({
  loadTokens: async () => ({ accessToken: "test." + btoa(JSON.stringify({ sub: "a" })) + ".test" }),
  subscribeSession: () => () => {},
}));
jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
}));
jest.mock("@/lib/api", () => ({
  ApiError: class extends Error {},
  api: async (path: string, options: { body: unknown }) => {
    if (path === "/me/preferences") return jest.requireActual("@/lib/units").DEFAULT_UNITS;
    if (path.startsWith("/health/day?date=")) return jest.requireActual("@/lib/wellness-model").emptyDay(path.split("=")[1]);
    if (path === "/health/metrics") return mockUpload(options.body);
    throw new Error(path);
  },
}));

// Keep the real provider and form logic. Substitute native presentation and translations.
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));
jest.mock("@/constants/dashboard-theme", () => ({ dashboardColors: () => ({}) }));
jest.mock("@/components/dash-text", () => ({ DashText: "Text" }));
jest.mock("@/components/themed-text", () => ({ ThemedText: "Text" }));
jest.mock("@/components/bottom-sheet", () => ({ BottomSheet: "View" }));
jest.mock("@/components/profile-select", () => ({ ProfileSelect: () => null }));
jest.mock("@/components/text-field", () => ({ TextField: "TextInput" }));
jest.mock("@/components/button", () => ({
  Button: ({ label, ...props }: { label: string }) => {
    const { Text } = jest.requireActual("react-native");
    return <Text {...props}>{label}</Text>;
  },
}));

const date = "2026-10-24";
function Form() {
  const { loading, accountId } = useWellness();
  if (loading || !accountId) return null;
  return <QuickCheckIn day={emptyDay(date)} onClose={jest.fn()} />;
}

async function openForm() {
  await render(<WellnessProvider><Form /></WellnessProvider>);
  await screen.findByText("common.save");
  jest.mocked(AsyncStorage.setItem).mockClear();
}

async function press(label: string) {
  await fireEvent.press(await screen.findByText(label));
}

describe("Quick check-in and wellness store", () => {
  it("rejects an empty submission without persisting or uploading", async () => {
    await openForm();
    await press("common.save");
    expect(screen.getByText("wellness.invalid")).toBeTruthy();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    expect(mockUpload).not.toHaveBeenCalled();
  });

  it("persists the selected day's water before reporting an offline save", async () => {
    mockUpload.mockRejectedValueOnce(new Error("offline"));
    await openForm();
    await press("+250 ml");
    await press("+250 ml");
    await press("common.save");
    await screen.findByText("wellness.pending");
    const draft = expect.objectContaining({
      date, source: "manual", metrics: [{ type: "waterMl", value: 500 }],
    });
    const [key, raw] = jest.mocked(AsyncStorage.setItem).mock.calls[0];
    expect(key).toBe("lw.wellness.a");
    expect(JSON.parse(raw).queue).toEqual([draft]);
    expect(mockUpload).toHaveBeenCalledWith(draft);
    expect(jest.mocked(AsyncStorage.setItem).mock.invocationCallOrder[0])
      .toBeLessThan(mockUpload.mock.invocationCallOrder[0]);
  });

  it("reports disk failure and allows retry without duplicating the record", async () => {
    await openForm();
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error("disk full"));
    await press("+250 ml");
    await press("common.save");
    await screen.findByText("wellness.saveError");
    expect(mockUpload).not.toHaveBeenCalled();
    mockUpload.mockResolvedValueOnce(emptyDay(date));
    await press("common.save");
    await screen.findByText("wellness.synced");
    expect(mockUpload).toHaveBeenCalledTimes(1);
    const calls = jest.mocked(AsyncStorage.setItem).mock.calls;
    expect(JSON.parse(calls[calls.length - 1][1]).queue).toEqual([]);
  });
});

describe("AI history", () => {
  beforeEach(() => { mockReports.mockResolvedValue([]); });
  async function openHistory() {
    await render(<WellnessProvider><AiHistory /></WellnessProvider>);
  }

  it.each(["under18", "unknown"])("hides report actions for %s", async (eligibility) => {
    mockStatus.mockResolvedValueOnce({ eligibility });
    await openHistory();
    await screen.findByText("aiPreview." + eligibility);
    expect(screen.queryByText("ai.newReport")).toBeNull();
    expect(screen.queryByText("ai.turnOn")).toBeNull();
  });

  it("recovers from network failure and offers consent for an adult", async () => {
    mockStatus.mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ eligibility: "adult", consent: false });
    await openHistory();
    await screen.findByText("ai.errors.network");
    await press("ai.retry");
    await screen.findByText("ai.noReports");
    expect(screen.queryByText("ai.errors.network")).toBeNull();
    expect(screen.queryByText("ai.newReport")).toBeNull();
    await press("ai.turnOn");
    expect(mockPush).toHaveBeenCalledWith("/ai-report");
  });

  it("opens a saved report by ID for a consenting adult", async () => {
    mockStatus.mockResolvedValueOnce({ eligibility: "adult", consent: true });
    mockReports.mockResolvedValueOnce([{ id: "r1", summary: "More walking" }]);
    await openHistory();
    await screen.findByText("ai.newReport");
    await press("More walking");
    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/ai-reports/[id]", params: { id: "r1" },
    });
  });
});
