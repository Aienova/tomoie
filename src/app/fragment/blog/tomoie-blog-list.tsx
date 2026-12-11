"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import blogData from "@/app/data/blog.json";
import { useLanguage } from "@/app/language-system";
import { formatDate } from "@/app/format-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry,
  withBasePath
} from "@/app/router";

interface BlogCategory {
  key: string;
  label: LocalizedText;
}

export interface BlogPost {
  slug: string;
  url: string;
  category: string;
  date: string;
  readingMinutes: number;
  image: string;
  title: LocalizedText;
  excerpt: LocalizedText;
}

const blog = blogData as { categories: BlogCategory[]; posts: BlogPost[] };
const sortedPosts = blog.posts.slice().sort((a, b) => b.date.localeCompare(a.date));

interface TomoieBlogListData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  /** Shows only the N most recent posts (home page teaser) — every post when unset. */
  limit?: number;
  /** Category filter chips above the list. */
  showFilters?: boolean;
  allLabel: LocalizedText;
  readMoreLabel: LocalizedText;
  minutesLabel: LocalizedText;
  cta?: {
    label: LocalizedText;
    url: string;
  };
}

/**
 * Renders the TomoieBlogList component: article cards (image, category, date, reading time,
 * title, excerpt) read from blog.json, newest first, with optional category filters and limit.
 * Each card links to the article's own page in pages.json (page-start + article-regular).
 */
export default function TomoieBlogList({ data }: FragmentProps<TomoieBlogListData>) {
  const { language } = useLanguage();
  const [category, setCategory] = useState("all");

  const posts = useMemo(() => {
    const filtered = sortedPosts.filter((post) => category === "all" || post.category === category);
    return data.limit ? filtered.slice(0, data.limit) : filtered;
  }, [category, data.limit]);

  const categoryLabel = (key: string) => getLocalizedText(blog.categories.find((item) => item.key === key)?.label, language);

  return (
    <section className="tomoie-blog-list" style={getBackgroundStyle(data)}>
      <div className="tomoie-blog-list-inner">
        <h2>{getLocalizedText(data.title, language)}</h2>
        <p className="tomoie-simulator-intro">{getLocalizedText(data.description, language)}</p>

        {data.showFilters ? (
          <div className="tomoie-chip-filters">
            <button type="button" className={category === "all" ? "is-active" : ""} onClick={() => setCategory("all")}>
              {getLocalizedText(data.allLabel, language)}
            </button>
            {blog.categories.map((item) => (
              <button key={item.key} type="button" className={category === item.key ? "is-active" : ""} onClick={() => setCategory(item.key)}>
                {getLocalizedText(item.label, language)}
              </button>
            ))}
          </div>
        ) : null}

        <ul className="tomoie-blog-grid">
          {posts.map((post) => (
            <li key={post.slug} className="tomoie-blog-card">
              <Link href={post.url}>
                <span className="tomoie-blog-card-image" style={{ backgroundImage: `url(${withBasePath(post.image)})` }} aria-hidden="true" />
                <span className="tomoie-blog-card-body">
                  <span className="tomoie-blog-card-meta">
                    <span className="tomoie-tag">{categoryLabel(post.category)}</span>
                    <span>
                      {formatDate(post.date)} · {post.readingMinutes} {getLocalizedText(data.minutesLabel, language)}
                    </span>
                  </span>
                  <strong>{getLocalizedText(post.title, language)}</strong>
                  <span className="tomoie-blog-card-excerpt">{getLocalizedText(post.excerpt, language)}</span>
                  <span className="tomoie-blog-card-more">
                    {getLocalizedText(data.readMoreLabel, language)} <i className="fa fa-arrow-right" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {data.cta ? (
          <Link href={data.cta.url} className="tomoie-cta-button">
            {getLocalizedText(data.cta.label, language)}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
