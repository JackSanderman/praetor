'use client';

export function SkeletonLine({ w = '100%', h = 12 }: { w?: string; h?: number }) {
  return <div className="skeleton" style={{ width: w, height: h }} aria-hidden />;
}

export function OpinionSkeleton() {
  return (
    <div className="folio emboss rounded-sm p-7" aria-hidden>
      <div className="space-y-3">
        <SkeletonLine w="42%" h={10} />
        <SkeletonLine w="78%" h={22} />
      </div>
      <div className="my-6 h-px bg-[var(--hairline)]" />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2.5">
          <SkeletonLine w="38%" h={9} />
          <SkeletonLine />
          <SkeletonLine w="92%" />
          <SkeletonLine w="84%" />
        </div>
        <div className="space-y-2.5">
          <SkeletonLine w="38%" h={9} />
          <SkeletonLine />
          <SkeletonLine w="90%" />
          <SkeletonLine w="80%" />
        </div>
      </div>
    </div>
  );
}

export function DocketSkeleton() {
  return (
    <div className="space-y-2.5" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-sm border border-[var(--hairline)] p-3">
          <SkeletonLine w="30%" h={8} />
          <div className="mt-2">
            <SkeletonLine w="86%" h={12} />
          </div>
        </div>
      ))}
    </div>
  );
}
