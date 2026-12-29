import Link from "next/link";
import { revalidatePath } from "next/cache";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SignOutButton } from "@/components/ui/sign-out-button";
import { AdminMobileNav } from "@/components/admin/admin-mobile-nav";
import { ROLE_LABEL } from "@/lib/roles";

// "managerTier" items are visible to Owner, Co-founder, and Managerial Admin,
// hidden from Staff Admin. "ownerOnly" items are visible to the Owner alone.
// "approverTier" items are visible to Owner and Co-founder -- the two roles
// who can approve a drafted quote.
const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", managerTier: false, ownerOnly: false, approverTier: false },
  { label: "Products", href: "/admin/products", managerTier: false, ownerOnly: false, approverTier: false },
  { label: "Categories", href: "/admin/categories", managerTier: false, ownerOnly: false, approverTier: false },
  { label: "Inquiries", href: "/admin/inquiries", managerTier: false, ownerOnly: false, approverTier: false },
  { label: "Approvals", href: "/admin/approvals", managerTier: false, ownerOnly: false, approverTier: true },
  { label: "Customers", href: "/admin/customers", managerTier: true, ownerOnly: false, approverTier: false },
  { label: "Pages", href: "/admin/pages", managerTier: false, ownerOnly: false, approverTier: false },
  { label: "Resources", href: "/admin/resources", managerTier: false, ownerOnly: false, approverTier: false },
  { label: "Awards", href: "/admin/awards", managerTier: false, ownerOnly: false, approverTier: false },
  { label: "Settings", href: "/admin/settings", managerTier: false, ownerOnly: false, approverTier: false },
  { label: "Team", href: "/admin/team", managerTier: true, ownerOnly: false, approverTier: false },
  { label: "Notifications", href: "/admin/notifications", managerTier: false, ownerOnly: true, approverTier: false },
  { label: "Profile", href: "/admin/profile", managerTier: false, ownerOnly: false, approverTier: false },
];

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const me = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } })
    : null;
  const role = me?.role ?? "ADMIN";
  const isOwner = role === "OWNER";
  const canManage = isOwner || role === "CO_FOUNDER" || role === "MANAGERIAL";
  const canApprove = isOwner || role === "CO_FOUNDER";
  const roleLabel = ROLE_LABEL[role];

  const navItems = NAV_ITEMS.filter(
    (item) => (!item.managerTier || canManage) && (!item.ownerOnly || isOwner) && (!item.approverTier || canApprove),
  );

  async function doSignOut() {
    "use server";
    // Must run before signOut(): its redirect() throws to interrupt
    // execution, so anything after the await never runs. Revalidates the
    // root layout (and Header) so the destination page doesn't render the
    // pre-sign-out "Sign out" state from Next's router cache.
    revalidatePath("/", "layout");
    await signOut({ redirectTo: "/account/login" });
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col sm:flex-row sm:gap-6 sm:pb-6 sm:pl-6 sm:pt-6 lg:pl-8 md:min-h-[calc(100vh-76px)]">
      <AdminMobileNav navItems={navItems} roleLabel={roleLabel} signOutAction={doSignOut} />
      <aside className="hidden w-56 shrink-0 self-start rounded-lg border border-border bg-surface sm:sticky sm:top-[88px] sm:block sm:max-h-[calc(100vh-112px)] sm:overflow-y-auto md:top-[100px] md:max-h-[calc(100vh-124px)]">
        <div className="p-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
            BioPharmacule
          </p>
          <p className="text-sm text-ink-soft">{roleLabel}</p>
        </div>
        <nav className="flex flex-col gap-0.5 px-3" aria-label="Admin">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-ink-soft hover:bg-bg hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto p-3">
          <SignOutButton
            action={doSignOut}
            redirectTo="/account/login"
            variant="ghost"
            className="w-full justify-start px-3"
          >
            Sign out
          </SignOutButton>
        </div>
      </aside>
      <div className="flex-1 bg-bg">{children}</div>
    </div>
  );
}
