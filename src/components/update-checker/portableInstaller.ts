// Portable installs cannot self-update. Only link to NSIS assets in the
// same release repository as the updater manifest.
export const PORTABLE_RELEASES_URL =
  "https://github.com/cjpais/Handy/releases/latest";

export function resolvePortableInstallerUrl(
  rawJson: Record<string, unknown> | undefined,
  platformName: string,
  archName: string,
): string {
  if (platformName !== "windows") return PORTABLE_RELEASES_URL;

  const platforms = rawJson?.platforms;
  if (!platforms || typeof platforms !== "object") return PORTABLE_RELEASES_URL;

  const entry = (platforms as Record<string, unknown>)[
    `windows-${archName}-nsis`
  ];
  if (!entry || typeof entry !== "object") return PORTABLE_RELEASES_URL;

  const url = (entry as Record<string, unknown>).url;
  if (typeof url !== "string") return PORTABLE_RELEASES_URL;
  return /^https:\/\/github\.com\/cjpais\/Handy\/releases\/download\/v[\w.-]+\/[\w.-]+-setup\.exe$/.test(
    url,
  )
    ? url
    : PORTABLE_RELEASES_URL;
}
