import "server-only";
import snapshot from "@/config/reference-snapshot.json";
import { personalClientConfig } from "@/config/site-client";

// Public GitHub calendar and repository dates, captured through 2026-12-15 UTC.
// A configured GitHub token enables live data instead.
export const referenceSnapshot =
  personalClientConfig.githubUsername === snapshot.username ? snapshot : null;
