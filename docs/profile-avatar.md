# Profile photos

Tap the round avatar/camera badge in Profile or Edit profile. Choose Upload/Change photo, select an image, and the app centre-crops it to a 256×256 JPEG thumbnail. Photos save immediately, independently of Save changes for the other profile fields.

The thumbnail is saved through authenticated `/me/profile` and cached in local profile state. `/me` restores it after sign-in. Cancel leaves the original avatar unchanged; a failed save shows an error and preserves it. Remove photo clears only the avatar, reverting to initials or the person icon.

BN migration `20261016070000_profile_avatar` adds nullable `Profile.avatarDataUrl`. Input is restricted to JPEG data URLs up to 90,000 characters; remote URLs and SVG are rejected. Only the authenticated user's profile is updated. Export includes the photo and deleting the account removes its profile. This small-image approach avoids a separate public file store; larger media would need dedicated storage.

Uses SDK 57-compatible `expo-image-picker` and `expo-image-manipulator`. The picker selects images only; camera/microphone permissions are disabled in the config plugin. Expo Go bundles both modules; config-plugin changes require a new native build. Native photo selection/cropping still needs physical-device verification.

Verified: browser upload and reload persistence with a generated test image; backend ownership, validation, removal and profile preservation tests; FN lint/typecheck and BN lint/build.

Codex assisted with the implementation and checks.
