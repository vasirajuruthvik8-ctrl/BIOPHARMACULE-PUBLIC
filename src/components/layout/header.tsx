import { revalidatePath } from "next/cache";
import { getNavigationTree } from "@/lib/navigation";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logout as customerLogout } from "@/app/account/actions";
import { SiteHeader } from "./site-header";
import { detectCountry } from "@/lib/geo";
import { ROLE_LABEL } from "@/lib/roles";

export async function Header({
  customerName,
  customerPrefill,
}: {
  customerName: string | null;
  customerPrefill: { name: string; email: string; phone: string | null; company: string | null } | null;
}) {
  const [nav, session, detectedCountry] = await Promise.all([getNavigationTree(), auth(), detectCountry()]);
  const admin = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true, name: true } })
    : null;
  const isAdmin = Boolean(admin);
  const adminLabel = admin ? (admin.name ? `${ROLE_LABEL[admin.role]} (${admin.name.split(" ")[0]})` : ROLE_LABEL[admin.role]) : null;

  async function adminSignOut() {
    "use server";
    // Must run before signOut(): its redirect() throws to interrupt
    // execution, so anything after the await never runs. The root layout
    // (and this Header) is cached across navigations -- without revalidating
    // it, the destination page can still render the pre-sign-out "Sign out"
    // state from Next's router cache instead of "Sign in". (The
    // SignOutButton client component also forces a hard reload as a
    // second, more reliable line of defense against the same staleness.)
    revalidatePath("/", "layout");
    await signOut({ redirectTo: "/account/login" });
  }

  return (
    <SiteHeader
      nav={nav}
      customerName={customerName}
      customerPrefill={customerPrefill}
      isAdmin={isAdmin}
      adminLabel={adminLabel}
      adminSignOutAction={adminSignOut}
      customerSignOutAction={customerLogout}
      detectedCountry={detectedCountry}
    />
  );
}
