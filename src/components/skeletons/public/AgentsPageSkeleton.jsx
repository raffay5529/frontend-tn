import { AgentGridSkeleton, Skeleton, SkeletonText } from "../../common/Skeleton";

export default function AgentsPageSkeleton() {
  return (
    <div className="tn-public-page tn-agents-page tn-agents-directory-page" aria-hidden="true">
      <header className="tn-agt-dir-hero tn-skeleton-hero-banner">
        <Skeleton className="tn-skeleton-fill" />
        <div className="tn-container tn-agt-dir-hero-inner">
          <Skeleton className="tn-skeleton-line tn-skeleton-line--label" />
          <Skeleton className="tn-skeleton-line tn-skeleton-line--short" />
          <div className="tn-agt-search-panel">
            <Skeleton className="tn-skeleton-search-bar" />
          </div>
        </div>
      </header>

      <section className="tn-section tn-agt-dir-body">
        <div className="tn-container">
          <div className="tn-agt-spotlight-strip">
            <div className="tn-agt-spotlight-copy">
              <SkeletonText lines={2} />
            </div>
            <Skeleton className="tn-skeleton-chip" />
          </div>
          <AgentGridSkeleton count={6} />
        </div>
      </section>
    </div>
  );
}
