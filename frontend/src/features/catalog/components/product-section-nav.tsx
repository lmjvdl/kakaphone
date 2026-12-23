import { formatNumber } from "@/lib/format";
import { strings } from "@/lib/strings";

interface ProductSectionNavProps {
  hasSpecs: boolean;
  hasDescription: boolean;
  reviewCount: number | null;
  questionCount: number | null;
}

const link = "transition-smooth shrink-0 border-b-2 border-transparent px-1 py-2 text-sm font-medium text-fg-muted hover:border-primary hover:text-primary-ink";

/** In-page jump links to the product's detail sections (counts only when the data loaded). */
export function ProductSectionNav({ hasSpecs, hasDescription, reviewCount, questionCount }: ProductSectionNavProps) {
  return (
    <nav aria-label="بخش‌های صفحه محصول" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {hasSpecs && <a href="#specs" className={link}>{strings.specs}</a>}
      {hasDescription && <a href="#description" className={link}>{strings.description}</a>}
      {reviewCount !== null && <a href="#reviews" className={link}>{strings.reviewsTitle}{reviewCount > 0 && ` (${formatNumber(reviewCount)})`}</a>}
      {questionCount !== null && <a href="#questions" className={link}>{strings.questionsTitle}{questionCount > 0 && ` (${formatNumber(questionCount)})`}</a>}
    </nav>
  );
}
