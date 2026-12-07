const { withAppBuildGradle } = require('expo/config-plugins');

module.exports = function withWindowsCmakeStaging(config) {
  return withAppBuildGradle(config, config => {
    const anchor = 'android {';
    const marker = '// Windows native build staging';
    const source = config.modResults.contents;
    if (source.includes(marker)) return config;
    if (!source.includes(anchor)) throw new Error('Android Gradle template changed.');

    config.modResults.contents = source.replace(anchor, `${anchor}
    // Windows native build staging
    // Keep the CMake object path within Ninja's limit on Windows.
    if (System.getProperty('os.name').startsWith('Windows')) {
        externalNativeBuild.cmake.buildStagingDirectory = rootProject.file('../.cxx')
        defaultConfig.externalNativeBuild.cmake.arguments '-DCMAKE_OBJECT_PATH_MAX=250'
    }`);
    return config;
  });
};
