import Link from "next/link";

import { strings } from "@/lib/strings";

const LINK = "transition-smooth font-bold text-fg underline decoration-fg/30 underline-offset-4 hover:text-signal-ink hover:decoration-current";

/** Consent line under the login button; the terms and privacy pages open in a new tab so the form state is kept. */
export function LoginTerms() {
  return (
    <p className="text-center text-xs leading-6 text-fg-muted">
      {strings.loginTermsBefore}{" "}
      <Link href="/terms" target="_blank" className={LINK}>{strings.loginTermsRules}</Link>{" "}
      {strings.loginTermsAnd}{" "}
      <Link href="/privacy" target="_blank" className={LINK}>{strings.loginTermsPrivacy}</Link>{" "}
      {strings.loginTermsAfter}
    </p>
  );
}
