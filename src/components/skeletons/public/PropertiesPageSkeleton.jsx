import {
  PropertyGridSkeleton,
  Skeleton,
  SkeletonText,
} from "../../common/Skeleton";

export default function PropertiesPageSkeleton() {
  return (
    <div className="tn-public-page tn-properties-page" aria-hidden="true">
      <div className="tn-page-banner tn-props-hero-banner tn-skeleton-hero-banner">
        <Skeleton className="tn-skeleton-fill" />
        <div className="tn-container tn-props-hero-content">
          <div className="tn-props-hero-heading">
            <Skeleton className="tn-skeleton-line tn-skeleton-line--label" />
            <Skeleton className="tn-skeleton-line tn-skeleton-line--short" />
            <SkeletonText lines={2} />
          </div>
          <div className="tn-properties-search-bar">
            <Skeleton className="tn-skeleton-search-bar" />
          </div>
        </div>
      </div>

      <section className="tn-section tn-properties-main-section">
        <div className="tn-container">
          <div className="tn-props-quick-pills">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className="tn-skeleton-pill" />
            ))}
          </div>
          <div className="tn-properties-layout">
            <aside className="tn-properties-filters tn-skeleton-filters">
              {[0, 1, 2, 3, 4].map((item) => (
                <div key={item}>
                  <Skeleton className="tn-skeleton-line tn-skeleton-line--label" />
                  <Skeleton className="tn-skeleton-input" />
                </div>
              ))}
            </aside>
            <div className="tn-properties-results">
              <div className="tn-results-meta">
                <Skeleton className="tn-skeleton-line tn-skeleton-line--tiny" />
              </div>
              <PropertyGridSkeleton count={8} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
