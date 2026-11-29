const { withAndroidManifest, withAppBuildGradle, AndroidConfig } = require('expo/config-plugins');

const cleartextSetting = 'manifestPlaceholders.apiAllowHttp = (System.getenv("API_ALLOW_HTTP") == "1").toString()';

module.exports = function withTestHttp(config) {
  config = withAndroidManifest(config, config => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(config.modResults);
    application.$['android:usesCleartextTraffic'] = '${apiAllowHttp}';
    return config;
  });

  return withAppBuildGradle(config, config => {
    const { contents } = config.modResults;
    if (!contents.includes(cleartextSetting)) {
      const defaultConfig = /^(\s*)defaultConfig \{/m;
      if (config.modResults.language !== 'groovy' || !defaultConfig.test(contents)) {
        throw new Error('Could not configure the Android cleartext traffic manifest placeholder.');
      }
      config.modResults.contents = contents.replace(defaultConfig, `$&\n        ${cleartextSetting}`);
    }
    return config;
  });
};
