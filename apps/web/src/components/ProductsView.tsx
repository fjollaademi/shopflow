"use client";

import Link from "next/link";
import type { ProductList } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import { useI18n } from "@/lib/i18n";

type SP = { q?: string; category?: string; sort?: string };
const CATS = ["", "electronics", "computers", "fashion"];

export default function ProductsView({ data, sp }: { data: ProductList; sp: SP }) {
  const { t } = useI18n();
  const page = data.page;

  const href = (opts: { category?: string; page?: number }) => {
    const qs = new URLSearchParams();
    if (sp.q) qs.set("q", sp.q);
    const category = opts.category !== undefined ? opts.category : sp.category;
    if (category) qs.set("category", category);
    if (sp.sort) qs.set("sort", sp.sort);
    if (opts.page) qs.set("page", String(opts.page));
    const s = qs.toString();
    return s ? `/products?${s}` : "/products";
  };

  return (
    <main className="container">
      <div className="page-head">
        <h1>{t("products.title")}</h1>
        <p className="muted">{t("products.sub")}</p>
      </div>

      <form className="toolbar">
        <input className="search" name="q" defaultValue={sp.q} placeholder={t("products.search")} />
        {sp.category && <input type="hidden" name="category" value={sp.category} />}
        <select name="sort" defaultValue={sp.sort ?? "newest"}>
          <option value="newest">{t("sort.newest")}</option>
          <option value="price_asc">{t("sort.priceAsc")}</option>
          <option value="price_desc">{t("sort.priceDesc")}</option>
        </select>
        <button type="submit" className="btn btn-primary">{t("products.searchBtn")}</button>
      </form>

      <div className="chips">
        {CATS.map((c) => (
          <Link
            key={c}
            href={href({ category: c })}
            className={`chip${(sp.category ?? "") === c ? " active" : ""}`}
          >
            {c === "" ? t("cat.all") : t(`cat.${c}`)}
          </Link>
        ))}
      </div>

      <p className="muted small">{t("products.count", { n: data.total })}</p>

      {data.items.length === 0 ? (
        <div className="empty">
          <h3>{t("products.emptyTitle")}</h3>
          <p className="muted">{t("products.emptyText")}</p>
          <Link href="/products" className="btn">{t("products.clear")}</Link>
        </div>
      ) : (
        <div className="grid">
          {data.items.map((p) => <ProductCard key={p._id} p={p} />)}
        </div>
      )}

      {data.pages > 1 && (
        <div className="pagination">
          {page > 1 && <Link className="btn" href={href({ page: page - 1 })}>{t("page.prev")}</Link>}
          <span className="muted">{t("page.of", { p: page, n: data.pages })}</span>
          {page < data.pages && <Link className="btn" href={href({ page: page + 1 })}>{t("page.next")}</Link>}
        </div>
      )}
    </main>
  );
}
