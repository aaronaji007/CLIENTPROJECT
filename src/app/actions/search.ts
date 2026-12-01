"use server";
import { db } from "@/prisma/db";
import {
  specialties as fallbackSpecialties,
  packages as fallbackPackages,
  posts as fallbackPosts,
} from "@/lib/data";
import { readOverrides } from "@/lib/server-overrides";
import { clientIp, rateLimit } from "@/lib/server-admin-auth";

export type SearchResult = {
  type: "Specialty" | "Procedure" | "Package" | "Journal";
  title: string;
  slug: string;
  href: string;
};

type SearchableSpecialty = {
  slug: string;
  name: string;
  category: string;
  summary?: string;
  procedures?: readonly string[];
};
type SearchablePackage = {
  slug: string;
  name: string;
  specialty?: string;
  summary: string;
  includes?: readonly string[];
};
type SearchablePost = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
};

export async function searchDb(query: string): Promise<SearchResult[]> {
  if (typeof query !== "string") return [];
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  // Cap input size and rate-limit per IP — public endpoint.
  const capped = trimmed.length > 80 ? trimmed.slice(0, 80) : trimmed;

  const ip = await clientIp();
  if (!rateLimit(`search:${ip}`, 40, 60_000)) {
    return [];
  }

  const lowerQuery = capped.toLowerCase();

  let specialties: readonly SearchableSpecialty[] = fallbackSpecialties;
  let packages: readonly SearchablePackage[] = fallbackPackages;
  let posts: readonly SearchablePost[] = fallbackPosts;

  try {
    const [dbSpecs, dbPkgs, ov] = await Promise.all([
      db.orm.public.Specialty.all(),
      db.orm.public.Package.all(),
      readOverrides(),
    ]);
    if (dbSpecs.length > 0) specialties = dbSpecs;
    if (dbPkgs.length > 0) packages = dbPkgs;
    if (ov.allPosts && ov.allPosts.length > 0) posts = ov.allPosts;
  } catch {
    // Fall back gracefully to static catalog if DB or Blob is momentarily unreachable.
  }

  const results: SearchResult[] = [];
  const seen = new Set<string>();
  const push = (item: SearchResult) => {
    const key = `${item.type}:${item.href}:${item.title}`;
    if (!seen.has(key)) {
      seen.add(key);
      results.push(item);
    }
  };

  for (const s of specialties) {
    if (
      s.name.toLowerCase().includes(lowerQuery) ||
      s.category.toLowerCase().includes(lowerQuery) ||
      (s.summary && s.summary.toLowerCase().includes(lowerQuery))
    ) {
      push({
        type: "Specialty",
        title: s.name,
        slug: s.slug,
        href: `/specialties/${s.slug}`,
      });
    }

    if (Array.isArray(s.procedures)) {
      for (const proc of s.procedures) {
        if (proc.toLowerCase().includes(lowerQuery)) {
          push({
            type: "Procedure",
            title: `${proc} — ${s.category}`,
            slug: s.slug,
            href: `/specialties/${s.slug}`,
          });
        }
      }
    }
  }

  for (const p of packages) {
    const includesMatch =
      Array.isArray(p.includes) && p.includes.some((inc) => inc.toLowerCase().includes(lowerQuery));
    if (
      p.name.toLowerCase().includes(lowerQuery) ||
      p.summary.toLowerCase().includes(lowerQuery) ||
      (p.specialty && p.specialty.toLowerCase().includes(lowerQuery)) ||
      includesMatch
    ) {
      push({
        type: "Package",
        title: p.name,
        slug: p.slug,
        href: `/packages/${p.slug}`,
      });
    }
  }

  for (const post of posts) {
    if (
      post.title.toLowerCase().includes(lowerQuery) ||
      post.category.toLowerCase().includes(lowerQuery) ||
      post.excerpt.toLowerCase().includes(lowerQuery)
    ) {
      push({
        type: "Journal",
        title: post.title,
        slug: post.slug,
        href: `/blog/${post.slug}`,
      });
    }
  }

  return results.slice(0, 10);
}
