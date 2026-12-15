"use client";

import {
  Contrast,
  FolderOpen,
  Link,
  Monitor,
  Moon,
  Sun,
} from "@/components/shared/site-icons";
import { PixelIcon } from "@/components/shared/pixel-icon";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useMemo, useState } from "react";

import { PortfolioSticker } from "@/components/shared/portfolio-sticker";
import {
  CommandPalette,
  type CommandPaletteGroup,
  type CommandPaletteItem,
  type CommandPalettePage,
} from "@/components/ui/command-palette";
import { getEnabledComponents } from "@/config/components";
import projectFavicons from "@/config/project-favicons.generated.json";
import { projectsConfig } from "@/config/projects";
import { bannerClientConfig, showComponentGallery, siteUrl } from "@/config/site-client";
import type { Project } from "@/config/types";
import { playCopySound } from "@/lib/copy-sound";
import { cn } from "@/lib/utils";

const faviconByProject = new Map(Object.entries(projectFavicons));

function ProjectIcon({
  src,
  tone,
}: {
  src?: string;
  tone?: Project["faviconTone"];
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <FolderOpen aria-hidden className="size-4" />;
  }

  return (
    <Image
      src={src}
      alt=""
      width={16}
      height={16}
      className={cn(
        "size-4 rounded-sm object-contain",
        tone === "dark" && "dark:invert",
        tone === "light" && "invert dark:invert-0",
      )}
      unoptimized
      onError={() => setFailed(true)}
    />
  );
}

/**
 * The site-wide command palette, mounted once in the header. Every route is a
 * couple of keystrokes away — top-level pages, each showcase component, each
 * case study — plus theme controls and quick actions.
 */
export function SiteCommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { setTheme } = useTheme();

  const groups = useMemo<CommandPaletteGroup[]>(() => {
    const go = (href: string) => () => router.push(href);

    const componentItems: CommandPaletteItem[] = (showComponentGallery ? getEnabledComponents() : []).map(
      (component) => {
        return {
          id: `component-${component.id}`,
          label: component.title,
          icon: <PortfolioSticker name={component.icon} className="size-4" />,
          keywords: ["component", "showcase", component.id],
          onSelect: go(`/components/${component.id}`),
        };
      },
    );

    const projectItems: CommandPaletteItem[] = projectsConfig.map((project) => ({
      id: `project-${project.id}`,
      label: project.title,
      icon: (
        <ProjectIcon
          src={faviconByProject.get(project.id)}
          tone={project.faviconTone}
        />
      ),
      keywords: ["project", "case study", project.category, project.id],
      onSelect: go(`/project/${project.id}`),
    }));

    return [
      {
        label: "Navigate",
        items: [
          {
            id: "go-home",
            label: "Home",
            icon: <PortfolioSticker name="nav-home" className="size-4" />,
            keywords: ["landing", "start", "top"],
            onSelect: go("/"),
          },
          {
            id: "go-experience",
            label: "Experience",
            icon: <PortfolioSticker name="briefcase" className="size-4" />,
            keywords: ["career", "Cybergineer", "frontend", "employment"],
            onSelect: go("/#experience"),
          },
          {
            id: "go-posts",
            label: "Posts",
            icon: <PortfolioSticker name="notebook" className="size-4" />,
            keywords: ["blog", "articles", "writing", "technology"],
            onSelect: go("/posts"),
          },
          {
            id: "go-bookshelf",
            label: "Books",
            icon: <PixelIcon symbol="art-bookshelf" />,
            keywords: ["bookshelf", "reading", "notes", "collections"],
            onSelect: go("/#bookshelf"),
          },
          {
            id: "go-component-highlights",
            label: "Components",
            icon: <PortfolioSticker name="nav-components" className="size-4" />,
            keywords: ["skyline", "rooftop", "pixel", "playground", "shadcn"],
            onSelect: go("/#components"),
          },
          ...(showComponentGallery ? [{
            id: "go-components",
            label: "All components",
            icon: <PortfolioSticker name="nav-components" className="size-4" />,
            keywords: ["registry", "catalog", "showcase"],
            onSelect: go("/components"),
          }] : []),
          {
            id: "go-about",
            label: "About",
            icon: <PortfolioSticker name="nav-testimonials" className="size-4" />,
            keywords: ["Nikhil", "bio", "Chandigarh"],
            onSelect: go("/#about"),
          },
          {
            id: "go-work",
            label: "Work",
            icon: <PortfolioSticker name="work-open" className="size-4" />,
            keywords: ["projects", "portfolio"],
            onSelect: go("/#projects"),
          },
          {
            id: "go-contact",
            label: "Contact",
            icon: <PortfolioSticker name="nav-sponsor" className="size-4" />,
            keywords: ["socials", "email", "Instagram", "GitHub"],
            onSelect: go("/#socials"),
          },
        ],
      },
      ...(componentItems.length ? [{ label: "Components", items: componentItems }] : []),
      { label: "Projects", items: projectItems },
      {
        label: "Actions",
        items: [
          {
            id: "open-github",
            label: "Open GitHub",
            icon: <PixelIcon symbol="brand-github" className="size-4" />,
            badge: "external",
            keywords: ["repo", "source", "repository", "code", "stars"],
            onSelect: () =>
              window.open(bannerClientConfig.openSourceUrl, "_blank"),
          },
          {
            id: "copy-url",
            label: "Copy site URL",
            icon: <Link className="size-4" />,
            keywords: ["link", "share", "address", "copy"],
            onSelect: () => {
              navigator.clipboard
                ?.writeText(siteUrl)
                .then(() => playCopySound())
                .catch(() => {});
            },
          },
          {
            id: "change-theme",
            label: "Change theme…",
            icon: <Contrast className="size-4" />,
            keywords: ["dark", "light", "system", "appearance", "mode"],
            page: "theme",
          },
        ],
      },
    ];
  }, [router]);

  const pages = useMemo<CommandPalettePage[]>(
    () => [
      {
        id: "theme",
        label: "Theme",
        placeholder: "Search themes…",
        items: [
          {
            id: "theme-light",
            label: "Light",
            icon: <Sun className="size-4" />,
            onSelect: () => setTheme("light"),
          },
          {
            id: "theme-dark",
            label: "Dark",
            icon: <Moon className="size-4" />,
            onSelect: () => setTheme("dark"),
          },
          {
            id: "theme-system",
            label: "System",
            icon: <Monitor className="size-4" />,
            onSelect: () => setTheme("system"),
          },
        ],
      },
    ],
    [setTheme],
  );

  return (
    <CommandPalette
      groups={groups}
      pages={pages}
      open={open}
      onOpenChange={onOpenChange}
      recents
      hotkey={false}
    />
  );
}
