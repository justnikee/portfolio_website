import type { SVGProps } from "react";

type PixelIconProps = SVGProps<SVGSVGElement> & {
  symbol: string;
  size?: number | string;
};

// All artwork shares one cacheable sprite. The nested symbol centres itself
// within the slot, including the wide train ticket and the About illustrations.
export function PixelIcon({ symbol, size = 16, ...props }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <use href={`/icons/sector.svg#${symbol}`} width="100%" height="100%" />
    </svg>
  );
}
