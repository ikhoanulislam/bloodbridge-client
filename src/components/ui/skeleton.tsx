import type { ComponentProps } from "react";
// DaisyUI skeleton component, adapted to BloodBridge's existing theme.
export function Skeleton({className = "", ...props}: ComponentProps<"div">) {
  return <div {...props} aria-hidden="true" className={`dui-skeleton bb-final-skeleton ${className}`} />;
}
export function LoadingSkeleton({label}: {label: string}) {
  return <div role="status" aria-live="polite" className="bb-final-loading"><span className="bb-final-loading-label">{label}…</span><div aria-hidden="true" className="bb-final-skeleton-grid">{[0,1,2].map(i=><div className="bb-final-skeleton-card" key={i}><Skeleton className="bb-final-skeleton-short"/><Skeleton/><Skeleton className="bb-final-skeleton-medium"/></div>)}</div></div>;
}

