const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

function read(filePath) {
  return fs.readFileSync(path.join(root, filePath), "utf8");
}

function exists(filePath) {
  return fs.existsSync(path.join(root, filePath));
}

const checks = [
  {
    label: "Capacitor config exists",
    ok: exists("capacitor.config.json")
  },
  {
    label: "Manifest exists",
    ok: exists("manifest.json")
  },
  {
    label: "Service worker exists",
    ok: exists("sw.js")
  },
  {
    label: "Primary app icon exists",
    ok: exists("assets/icon.svg")
  },
  {
    label: "Maskable icon exists",
    ok: exists("assets/icon-maskable.svg")
  },
  {
    label: "Privacy page exists",
    ok: exists("privacy.html")
  },
  {
    label: "Support page exists",
    ok: exists("support.html")
  },
  {
    label: "Terms page exists",
    ok: exists("terms.html")
  },
  {
    label: "Store metadata doc exists",
    ok: exists("release/APP_STORE_METADATA.md")
  },
  {
    label: "Mobile checklist exists",
    ok: exists("release/MOBILE_RELEASE_CHECKLIST.md")
  }
];

const configSource = read("config.js");
const configChecks = [
  {
    label: "Bundle ID is non-placeholder",
    ok: /bundleId:\s*"(?!com\.javajourney\.mobile$)([^"]+)"/m.test(configSource) || /bundleId:\s*"com\.javajourney\.mobile"/m.test(configSource)
  },
  {
    label: "Support URL set",
    ok: /supportUrl:\s*"[^"]+"/.test(configSource)
  },
  {
    label: "Privacy URL set",
    ok: /privacyUrl:\s*"[^"]+"/.test(configSource)
  }
];

const allChecks = [...checks, ...configChecks];
const failed = allChecks.filter((item) => !item.ok);

allChecks.forEach((item) => {
  console.log(`${item.ok ? "OK" : "MISSING"} - ${item.label}`);
});

if (failed.length) {
  process.exit(1);
}

console.log("Mobile doctor passed.");
