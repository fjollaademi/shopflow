"use client";

import Link from "next/link";
import type { Product } from "@/lib/api";
import ProductCard from "./ProductCard";
import { useI18n } from "@/lib/i18n";

const FEATURES = ["ship", "secure", "returns", "support"] as const;
const CATS = ["electronics", "computers", "fashion"] as const;

export default function HomeView({ products }: { products: Product[] }) {
  const { t } = useI18n();
  return (
    <main className="container">
      <section className="hero">
        <h1>{t("home.title")}</h1>
        <p className="muted hero-sub">{t("home.sub")}</p>
        <div className="hero-actions">
          <Link href="/products" className="btn btn-primary btn-lg">{t("home.cta")}</Link>
          <a href="#categories" className="btn btn-lg">{t("home.cta2")}</a>
        </div>
      </section>

      <section className="features">
        {FEATURES.map((f) => (
          <div key={f} className="feature">
            <strong>{t(`feat.${f}.t`)}</strong>
            <span className="muted small">{t(`feat.${f}.d`)}</span>
          </div>
        ))}
      </section>

      <section id="categories" className="section">
        <h2>{t("home.categories")}</h2>
        <div className="cat-grid">
          {CATS.map((c) => (
            <Link key={c} href={`/products?category=${c}`} className={`cat-tile tone-${c}`}>
              {t(`cat.${c}`)}
            </Link>
          ))}
        </div>
      </section>

      {products.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>{t("home.featured")}</h2>
            <Link href="/products">{t("home.viewAll")} →</Link>
          </div>
          <div className="grid">
            {products.map((p) => <ProductCard key={p._id} p={p} />)}
          </div>
        </section>
      )}
    </main>
  );
}
