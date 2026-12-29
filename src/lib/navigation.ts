import { prisma } from "@/lib/prisma";

export type NavNode = {
  id: string;
  label: string;
  href: string;
  children: NavNode[];
};

export async function getNavigationTree(): Promise<NavNode[]> {
  const [items, publishedArticleCount] = await Promise.all([
    prisma.navigationItem.findMany({ orderBy: { order: "asc" } }),
    prisma.article.count({ where: { status: "PUBLISHED" } }),
  ]);

  const byParent = new Map<string | null, typeof items>();
  for (const item of items) {
    const key = item.parentId ?? null;
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key)!.push(item);
  }

  function build(parentId: string | null): NavNode[] {
    return (byParent.get(parentId) ?? []).map((item) => ({
      id: item.id,
      label: item.label,
      href: item.href,
      children: build(item.id),
    }));
  }

  const tree = build(null);

  // Not a real NavigationItem row -- computed on every request, same as the
  // sitemap, so "Resources" appears in the menu the moment there's at least
  // one published article and disappears again if that ever drops to zero,
  // with no admin step required either way.
  if (publishedArticleCount > 0) {
    const productsIndex = tree.findIndex((item) => item.href === "/products");
    const resourcesNode: NavNode = { id: "resources", label: "Resources", href: "/resources", children: [] };
    const insertAt = productsIndex === -1 ? tree.length : productsIndex + 1;
    tree.splice(insertAt, 0, resourcesNode);
  }

  return tree;
}
