// Keep the generated Nix package list in sync without running bun2nix on every install.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join, resolve } from "path";

const root = resolve(import.meta.dirname, "..");
const nixDir = join(root, ".nix");
const lockFile = join(root, "bun.lock");
const hashFile = join(nixDir, "bun-lock-hash");
const nixFile = join(nixDir, "bun.nix");

// Skip on Windows — bun2nix is Nix-only and hangs on Windows CI
if (process.platform === "win32") process.exit(0);

if (!existsSync(lockFile)) process.exit(0);

mkdirSync(nixDir, { recursive: true });

const currentHash = new Bun.CryptoHasher("sha256")
  .update(readFileSync(lockFile))
  .digest("hex");

const storedHash = existsSync(hashFile)
  ? readFileSync(hashFile, "utf-8").trim()
  : "";

if (currentHash === storedHash) process.exit(0);

console.log(
  `[check-nix-deps] bun.lock has changed, regenerating ${nixFile}...`,
);

const result = Bun.spawnSync(["bunx", "bun2nix", "-o", nixFile], {
  cwd: root,
  stdio: ["inherit", "inherit", "inherit"],
});

if (result.exitCode !== 0) {
  console.warn(
    "[check-nix-deps] Warning: bunx bun2nix failed. .nix/bun.nix may be outdated.",
  );
  console.warn(
    "[check-nix-deps] Nix users: run `bunx bun2nix -o .nix/bun.nix` manually.",
  );
  console.warn(
    "[check-nix-deps] Non-Nix users: this is safe to ignore, CI will catch it.",
  );
  // Exit 0 so that `bun install` is not blocked for non-Nix developers.
  // CI validates bun.nix independently.
  process.exit(0);
}

writeFileSync(hashFile, currentHash + "\n");
console.log(`[check-nix-deps] Updated ${nixFile}`);
console.log(
  "[check-nix-deps] Don't forget to commit: .nix/bun.nix .nix/bun-lock-hash",
);
