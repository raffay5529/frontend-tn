import {
  HeroSkeleton,
  PropertyGridSkeleton,
  Skeleton,
  SkeletonText,
} from "../../common/Skeleton";

export default function HomePageSkeleton() {
  return (
    <div className="tn-home" aria-hidden="true">
      <HeroSkeleton />
      <section className="tn-section">
        <div className="tn-container">
          <div className="tn-section-head">
            <Skeleton className="tn-skeleton-line tn-skeleton-line--label" />
            <SkeletonText lines={2} />
          </div>
          <PropertyGridSkeleton count={3} />
        </div>
      </section>
      <section className="tn-section tn-section--alt">
        <div className="tn-container">
          <div className="tn-skeleton-dest-grid">
            {[0, 1, 2, 3].map((item) => (
              <div className="tn-skeleton-dest-card" key={item}>
                <Skeleton className="tn-skeleton-fill" />
                <div className="tn-skeleton-card-body">
                  <Skeleton className="tn-skeleton-line tn-skeleton-line--short" />
                  <Skeleton className="tn-skeleton-line tn-skeleton-line--tiny" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
