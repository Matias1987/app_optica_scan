const { withDangerousMod } = require('expo/config-plugins');
const fs = require('node:fs/promises');
const path = require('node:path');

const rule = `# ML Kit discovers these registrars through manifest metadata and reflection.
-keep class com.google.mlkit.** implements com.google.firebase.components.ComponentRegistrar {
    public <init>();
}`;

module.exports = function withMlKitProguard(config) {
  return withDangerousMod(config, ['android', async config => {
    const file = path.join(config.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
    const contents = await fs.readFile(file, 'utf8');
    if (!contents.includes(rule)) await fs.appendFile(file, `\n${rule}\n`);
    return config;
  }]);
};
