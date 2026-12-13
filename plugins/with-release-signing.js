// Signs Android release builds with the team's own key instead of Expo's public debug key.
// Google sign-in only works for an app whose signing key (SHA-1) is registered in Firebase,
// and the debug key is the same for every Expo project, so it must not sign the real app.
//
// The key and its passwords are never in Git. The build reads them from Gradle properties,
// normally in ~/.gradle/gradle.properties on the computer that builds the APK:
//   LIVEWELL_RELEASE_STORE_FILE, LIVEWELL_RELEASE_KEY_ALIAS,
//   LIVEWELL_RELEASE_STORE_PASSWORD, LIVEWELL_RELEASE_KEY_PASSWORD
// Without them, the release build stops with an error instead of quietly using the debug key.
const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_CONFIG = `
        release {
            if (project.hasProperty('LIVEWELL_RELEASE_STORE_FILE')) {
                storeFile file(LIVEWELL_RELEASE_STORE_FILE)
                storePassword LIVEWELL_RELEASE_STORE_PASSWORD
                keyAlias LIVEWELL_RELEASE_KEY_ALIAS
                keyPassword LIVEWELL_RELEASE_KEY_PASSWORD
            }
        }`;

const MISSING_KEY_CHECK = `
// Added by plugins/with-release-signing.js
gradle.taskGraph.whenReady { graph ->
    if (graph.allTasks.any { it.name.toLowerCase().contains('release') } &&
            !project.hasProperty('LIVEWELL_RELEASE_STORE_FILE')) {
        throw new GradleException('Release signing key missing: set LIVEWELL_RELEASE_* in ~/.gradle/gradle.properties')
    }
}
`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes('LIVEWELL_RELEASE_STORE_FILE')) return cfg;

    const debugConfig = /(signingConfigs\s*\{\s*debug\s*\{[^}]*\})/;
    if (!debugConfig.test(gradle)) throw new Error('with-release-signing: signingConfigs.debug not found');
    gradle = gradle.replace(debugConfig, `$1${RELEASE_CONFIG}`);

    const releaseUsesDebug = /(release\s*\{[^{}]*?)signingConfig signingConfigs\.debug/;
    if (!releaseUsesDebug.test(gradle)) throw new Error('with-release-signing: release signingConfig not found');
    gradle = gradle.replace(releaseUsesDebug, '$1signingConfig signingConfigs.release');

    cfg.modResults.contents = gradle + MISSING_KEY_CHECK;
    return cfg;
  });
};
