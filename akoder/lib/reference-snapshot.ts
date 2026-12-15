import "server-only";
import snapshot from "@/config/reference-snapshot.json";
import { personalClientConfig } from "@/config/site-client";

// Publicly displayed values from akoder.xyz on December 15, 2026 (UTC).
// Never carry the reference site's metrics over to a different profile.
export const referenceSnapshot =
  personalClientConfig.githubUsername === "AdityaKodez" ? snapshot : null;
