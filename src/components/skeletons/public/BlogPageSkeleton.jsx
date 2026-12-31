import { BlogGridSkeleton, Skeleton, SkeletonText } from "../../common/Skeleton";

export default function BlogPageSkeleton() {
  return (
    <div className="tn-public-page tn-blog-page" aria-hidden="true">
      <header className="tn-page-banner tn-blog-hero tn-skeleton-hero-banner">
        <Skeleton className="tn-skeleton-fill" />
        <div className="tn-container tn-blog-hero-inner">
          <div className="tn-blog-hero-copy">
            <Skeleton className="tn-skeleton-line tn-skeleton-line--label" />
            <Skeleton className="tn-skeleton-line tn-skeleton-line--short" />
            <SkeletonText lines={2} />
          </div>
        </div>
      </header>

      <section className="tn-section">
        <div className="tn-container">
          <div className="tn-blog-toolbar">
            <div className="tn-blog-filters">
              {[0, 1, 2, 3, 4].map((item) => (
                <Skeleton key={item} className="tn-skeleton-pill" />
              ))}
            </div>
            <Skeleton className="tn-skeleton-search-bar tn-skeleton-search-bar--sm" />
          </div>
          <BlogGridSkeleton count={6} />
        </div>
      </section>
    </div>
  );
}
