"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/lib/toast-context";

// The Quick Inquiry dialog in the header can be opened from any page, so its
// submission (via submitInquiry's redirect(`${returnTo}?inquirySent=1`)) can
// land back on any page too. Rather than teach every page to render its own
// banner, this surfaces the result as a toast instead.
//
// Deliberately watches inquirySent/inquiryError, NOT the generic sent/error
// used by login, signup, forgot-password, admin actions, etc. -- an earlier
// version watched the generic names and fired this toast on top of totally
// unrelated pages (e.g. showing an inquiry-validation message on the login
// page) any time those flows redirected with their own ?error=. Contact and
// the product detail page use these same inquirySent/inquiryError names for
// their own inline banner, so they're skipped here to avoid double feedback.
const PAGES_WITH_OWN_BANNER = ["/contact", "/products/"];

export function InquiryResultToast() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    if (PAGES_WITH_OWN_BANNER.some((p) => pathname.startsWith(p))) return;

    const sent = searchParams.get("inquirySent");
    const error = searchParams.get("inquiryError");
    if (!sent && !error) return;

    showToast(
      sent
        ? "Thanks — your inquiry has been recorded. We'll follow up by email or phone."
        : `Error: ${error}`
    );
    router.replace(pathname, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only re-run when the URL actually changes
  }, [searchParams, pathname]);

  return null;
}
