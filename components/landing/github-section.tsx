import { GitHubActivity } from "@/components/landing/github-activity";
import { githubSectionConfig } from "@/config/github";
import { siteConfig } from "@/config/site";
import { fetchGithubData } from "@/lib/github/github";
import { referenceSnapshot } from "@/lib/reference-snapshot";
import {
  buildActivityCalendar,
  encodeCompactCalendar,
} from "@/lib/github/github-activity";

async function getCalendar() {
  if (!process.env.GITHUB_TOKEN) return referenceSnapshot?.compact;
  const contributions = await fetchGithubData(
    siteConfig.personal.githubUsername,
  );

  const calendar = buildActivityCalendar(
    contributions,
    githubSectionConfig.minWeeks,
  );
  if (!calendar) {
    return null;
  }

  return encodeCompactCalendar(calendar, githubSectionConfig.minWeeks);
}

export async function GitHubSection() {
  const compact = await getCalendar();
  if (!compact) return null;

  return (
    <div className="border-t border-dashed p-2">
      <GitHubActivity key={compact.end} compact={compact} />
    </div>
  );
}
