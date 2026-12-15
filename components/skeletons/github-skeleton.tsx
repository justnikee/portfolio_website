export function GitSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-t border-dashed p-2 motion-safe:animate-pulse"
    >
      <div className="pb-1">
        <div
          className="mt-6 h-[91px] w-[741px]"
          style={{
            backgroundColor: "var(--heatmap-level-0)",
            maskImage: "linear-gradient(90deg, transparent 1px, black 1px 12px, transparent 12px), linear-gradient(transparent 1px, black 1px 12px, transparent 12px)",
            maskSize: "13px 13px",
            maskComposite: "intersect",
          }}
        />
      </div>
      <div className="mt-2 flex h-4 items-center justify-center">
        <div className="h-2 w-24 bg-muted" />
      </div>
    </div>
  );
}
