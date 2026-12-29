import { toggleSavedProduct } from "@/app/account/saved/actions";

export function SaveProductButton({
  productId,
  isSaved,
  isLoggedIn,
  returnTo,
}: {
  productId: string;
  isSaved: boolean;
  isLoggedIn: boolean;
  returnTo: string;
}) {
  if (!isLoggedIn) {
    return (
      <a
        href="/account/login"
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-border px-4 py-2 text-sm font-medium text-ink-soft hover:border-primary hover:text-primary"
      >
        <HeartIcon filled={false} />
        Sign in to save
      </a>
    );
  }

  const action = toggleSavedProduct.bind(null, productId, returnTo);

  return (
    <form action={action}>
      <button
        type="submit"
        className={`inline-flex w-full items-center justify-center gap-1.5 rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
          isSaved
            ? "border-primary bg-primary-soft text-primary"
            : "border-border text-ink-soft hover:border-primary hover:text-primary"
        }`}
      >
        <HeartIcon filled={isSaved} />
        {isSaved ? "Saved" : "Save for later"}
      </button>
    </form>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 21s-6.7-4.35-9.3-8.1C1 10.2 1.6 6.6 4.6 5.1c2.3-1.15 4.8-.3 6 1.4l1.4 1.9 1.4-1.9c1.2-1.7 3.7-2.55 6-1.4 3 1.5 3.6 5.1 1.9 7.8C18.7 16.65 12 21 12 21Z" />
    </svg>
  );
}
