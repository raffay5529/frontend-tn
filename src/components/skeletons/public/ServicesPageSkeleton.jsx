import { GridSkeleton, Skeleton, SkeletonText } from "../../common/Skeleton";

export default function ServicesPageSkeleton() {
  return (
    <div className="tn-public-page tn-services-page" aria-hidden="true">
      <header className="tn-page-banner tn-services-hero tn-skeleton-hero-banner">
        <Skeleton className="tn-skeleton-fill" />
        <div className="tn-container tn-services-hero-inner">
          <div className="tn-services-hero-content">
            <Skeleton className="tn-skeleton-line tn-skeleton-line--label" />
            <Skeleton className="tn-skeleton-line tn-skeleton-line--short" />
            <SkeletonText lines={2} />
          </div>
        </div>
      </header>

      <section className="tn-section tn-services-body-section">
        <div className="tn-container">
          <div className="tn-services-section-head">
            <Skeleton className="tn-skeleton-line tn-skeleton-line--label" />
            <SkeletonText lines={2} />
          </div>
          <div className="tn-services-grid">
            <GridSkeleton bare count={6} />
          </div>
        </div>
      </section>
    </div>
  );
}
