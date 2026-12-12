import assert from "node:assert";
import {
  resolvePortableInstallerUrl,
  PORTABLE_RELEASES_URL,
} from "./portableInstaller";

const X64_SETUP =
  "https://github.com/cjpais/Handy/releases/download/v0.9.5/Handy_0.9.5_x64-setup.exe";
const ARM64_SETUP =
  "https://github.com/cjpais/Handy/releases/download/v0.9.5/Handy_0.9.5_arm64-setup.exe";

const manifest = {
  version: "0.9.5",
  platforms: {
    "windows-x86_64-nsis": { url: X64_SETUP, signature: "…" },
    "windows-x86_64-msi": {
      url: "https://github.com/cjpais/Handy/releases/download/v0.9.5/Handy_0.9.5_x64_en-US.msi",
    },
    "windows-aarch64-nsis": { url: ARM64_SETUP, signature: "…" },
    "darwin-aarch64": {
      url: "https://github.com/cjpais/Handy/releases/download/v0.9.5/Handy_aarch64.app.tar.gz",
    },
  },
};

assert.equal(
  resolvePortableInstallerUrl(manifest, "windows", "x86_64"),
  X64_SETUP,
);

assert.equal(
  resolvePortableInstallerUrl(manifest, "windows", "aarch64"),
  ARM64_SETUP,
);

assert.equal(
  resolvePortableInstallerUrl(undefined, "windows", "x86_64"),
  PORTABLE_RELEASES_URL,
);

assert.equal(
  resolvePortableInstallerUrl(manifest, "windows", "x86"),
  PORTABLE_RELEASES_URL,
);

assert.equal(
  resolvePortableInstallerUrl(manifest, "macos", "aarch64"),
  PORTABLE_RELEASES_URL,
);

assert.equal(
  resolvePortableInstallerUrl({ platforms: "nope" }, "windows", "x86_64"),
  PORTABLE_RELEASES_URL,
);

for (const url of [
  "file:///tmp/installer.exe",
  "https://github.com.example.org/cjpais/Handy/releases/download/v1/a-setup.exe",
  X64_SETUP.replace("cjpais", "other"),
  X64_SETUP.replace("v0.9.5", ".."),
  X64_SETUP.replace("https:", "http:"),
  X64_SETUP + "?redirect=other",
  "invalid",
]) {
  assert.equal(
    resolvePortableInstallerUrl(
      { platforms: { "windows-x86_64-nsis": { url } } },
      "windows",
      "x86_64",
    ),
    PORTABLE_RELEASES_URL,
  );
}

console.log("portableInstaller: all assertions passed");
