import { PixelIcon } from "./pixel-icon";
import type { SVGProps } from "react";

export type SiteIconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function createSiteIcon(id: string) {
  return function SiteIcon({ size = 24, ...props }: SiteIconProps) {
    return <PixelIcon symbol={`ui-${id}`} size={size} {...props} />;
  };
}

// Core shell + home page icons
export const ArrowBigDown = createSiteIcon("arrow-big-down");
export const ArrowBigUp = createSiteIcon("arrow-big-up");
export const ArrowUpRight = createSiteIcon("arrow-up-right");
export const ArrowUpRightCircle = ArrowUpRight;
export const BookmarkCheckIcon = createSiteIcon("bookmark-check");
export const Copy = createSiteIcon("copy");
export const Message = createSiteIcon("message-circle");
export const Moon = createSiteIcon("moon");
export const Plus = createSiteIcon("plus");
export const Search = createSiteIcon("search");
export const Star = createSiteIcon("star");
export const Sun = createSiteIcon("sun");
export const TrendingDown = createSiteIcon("trending-down");
export const TrendingUp = createSiteIcon("trending-up");
export const X = createSiteIcon("x");

// Sponsor + claim route icons
export const Armchair = createSiteIcon("armchair");
export const ArrowRight = createSiteIcon("arrow-right");
export const ArrowRightIcon = ArrowRight;
export const Check = createSiteIcon("check");
export const CircleAlert = createSiteIcon("circle-alert");
export const Coffee = createSiteIcon("coffee");
export const FlaskConical = createSiteIcon("flask-conical");
export const HandHeart = createSiteIcon("hand-heart");
export const Heart = createSiteIcon("heart");
export const Loader2 = createSiteIcon("loader-circle");
export const LockKeyhole = createSiteIcon("lock-keyhole");
export const PartyPopper = createSiteIcon("party-popper");
export const PenLine = createSiteIcon("pen-line");
export const Receipt = createSiteIcon("receipt");
export const Sparkles = createSiteIcon("sparkles");
export const Upload = createSiteIcon("upload");

// Components showcase, command palette, and error boundary icons
export const ArrowLeft = createSiteIcon("arrow-left");
export const ChevronDown = createSiteIcon("chevron-down");
export const Code = createSiteIcon("code");
export const CodeXml = createSiteIcon("code-xml");
export const Contrast = createSiteIcon("contrast");
export const FolderOpen = createSiteIcon("folder-open");
export const HeartHandshake = createSiteIcon("heart-handshake");
export const Home = createSiteIcon("house");
export const ImagePlus = createSiteIcon("image-plus");
export const Layers = createSiteIcon("layers");
export const Link = createSiteIcon("link");
export const MessageSquareQuote = createSiteIcon("message-square-quote");
export const Monitor = createSiteIcon("monitor");
export const RotateCcw = createSiteIcon("rotate-ccw");
export const Send = createSiteIcon("send");
export const ShieldCheck = createSiteIcon("shield-check");
export const Sparkle = createSiteIcon("sparkle");
export const Terminal = createSiteIcon("terminal");
