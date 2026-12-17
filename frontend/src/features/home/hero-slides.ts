/** One admin-managed banner shown in the campaign slider below the home hero. */
export interface HeroSlide {
  title: string;
  subtitle: string;
  href: string;
  tone: "primary" | "accent";
  image?: string | null;
  /** Small label above the title. */
  eyebrow?: string;
  /** Call-to-action label. */
  cta?: string;
}
