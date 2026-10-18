import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/hooks/use-theme";
import { useAppState } from "@/state/app-state";
import { useWellness } from "@/state/wellness-state";
import { api } from "@/lib/api";
import { BottomSheet } from "./bottom-sheet";
import { Button } from "./button";
import { DashText } from "./dash-text";
import { ThemedText } from "./themed-text";
import { WellnessIcon } from "./wellness-icon";

export function AvatarEditor() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { profile, updateProfile, hydrated } = useAppState();
  const { accountId } = useWellness();
  const owner = useRef(accountId);
  const pending = useRef(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    owner.current = accountId;
    return () => {
      owner.current = null;
    };
  }, [accountId]);
  const name = profile.displayName?.trim();
  const initials = name
    ?.split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toUpperCase();

  async function save(value: string | null, account: string) {
    await api("/me/profile", {
      method: "PUT",
      auth: true,
      accountId: account,
      body: { avatarDataUrl: value },
    });
    if (owner.current === account) {
      updateProfile({ avatarDataUrl: value });
      setOpen(false);
    }
  }
  async function choosePhoto() {
    if (!accountId || pending.current) return;
    const account = accountId;
    pending.current = true;
    setBusy(true);
    setError(false);
    try {
      // Invoked directly from the button: browsers require the picker to follow a user gesture.
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
        exif: false,
      });
      if (result.canceled || owner.current !== account) return;
      const asset = result.assets[0];
      const context = ImageManipulator.manipulate(asset.uri);
      const side = Math.min(asset.width, asset.height);
      context
        .crop({
          originX: (asset.width - side) / 2,
          originY: (asset.height - side) / 2,
          width: side,
          height: side,
        })
        .resize({ width: 256, height: 256 });
      const rendered = await context.renderAsync();
      const image = await rendered.saveAsync({
        format: SaveFormat.JPEG,
        compress: 0.75,
        base64: true,
      });
      if (!image.base64) throw new Error("Missing image");
      const value = "data:image/jpeg;base64," + image.base64;
      if (value.length > 90000) throw new Error("Image too large");
      if (owner.current === account) await save(value, account);
    } catch {
      if (owner.current === account) setError(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  async function removePhoto() {
    if (!accountId || pending.current) return;
    pending.current = true;
    setBusy(true);
    setError(false);
    try {
      await save(null, accountId);
    } catch {
      setError(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("avatar.edit")}
        disabled={!hydrated || !accountId || busy}
        onPress={() => {
          setError(false);
          setOpen(true);
        }}
        style={[
          styles.avatar,
          { backgroundColor: theme.accent, borderColor: theme.background },
        ]}
      >
        {profile.avatarDataUrl ? (
          <Image
            source={{ uri: profile.avatarDataUrl }}
            contentFit="cover"
            style={styles.photo}
            accessibilityLabel={t("avatar.photo")}
          />
        ) : initials ? (
          <DashText size={34} weight="800" color={theme.onAccent}>
            {initials}
          </DashText>
        ) : (
          <WellnessIcon name="person" color={theme.onAccent} size={46} />
        )}
        <View
          style={[
            styles.badge,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}
        >
          <WellnessIcon name="camera" color={theme.accent} size={17} />
        </View>
      </Pressable>
      {open ? (
        <BottomSheet
          title={t("avatar.edit")}
          onClose={() => setOpen(false)}
          busy={busy}
        >
          <ThemedText type="small" themeColor="textSecondary">
            {t("avatar.hint")}
          </ThemedText>
          {error ? (
            <ThemedText themeColor="danger">{t("avatar.error")}</ThemedText>
          ) : null}
          <Button
            label={t(
              busy
                ? "avatar.saving"
                : profile.avatarDataUrl
                  ? "avatar.change"
                  : "avatar.upload",
            )}
            disabled={busy}
            onPress={() => void choosePhoto()}
          />
          {profile.avatarDataUrl ? (
            <Button
              label={t("avatar.remove")}
              disabled={busy}
              variant="secondary"
              onPress={() => void removePhoto()}
            />
          ) : null}
        </BottomSheet>
      ) : null}
    </>
  );
}
const styles = StyleSheet.create({
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  photo: { width: 90, height: 90, borderRadius: 45 },
  badge: {
    position: "absolute",
    bottom: -2,
    right: -5,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
