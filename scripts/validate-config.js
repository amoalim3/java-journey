const fs = require("fs");
const path = require("path");

const configPath = path.join(__dirname, "..", "config.js");
const configSource = fs.readFileSync(configPath, "utf8");

const checks = [
  {
    label: "googleClientId",
    valid: /googleClientId:\s*"(?!YOUR_GOOGLE_CLIENT_ID)([^"]+)"/.test(configSource)
  },
  {
    label: "bundleId",
    valid: /bundleId:\s*"(?!com\.yourcompany\.javajourney)([^"]+)"/.test(configSource)
  },
  {
    label: "supportUrl",
    valid: /supportUrl:\s*"(?!https:\/\/example\.com\/support)([^"]+)"/.test(configSource)
  },
  {
    label: "privacyUrl",
    valid: /privacyUrl:\s*"(?!https:\/\/example\.com\/privacy)([^"]+)"/.test(configSource)
  }
];

const failed = checks.filter((item) => !item.valid);

if (failed.length) {
  console.error("Config validation failed for:");
  failed.forEach((item) => console.error(`- ${item.label}`));
  process.exit(1);
}

console.log("Config validation passed.");
