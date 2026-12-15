"use client";

import Link from "next/link";
import type { Product } from "@/lib/api";
import ProductThumb from "./ProductThumb";
import { useI18n } from "@/lib/i18n";

export default function ProductCard({ p }: { p: Product }) {
  const { t, tc, money } = useI18n();
  return (
    <Link href={`/products/${p._id}`} className="product-card">
      <ProductThumb title={p.title} category={p.category} image={p.images?.[0]} />
      <div className="product-body">
        <p className="muted small">{tc(p.category)}</p>
        <h3>{p.title}</h3>
        <div className="product-foot">
          <span className="price">{money(p.price)}</span>
          {p.stock <= 0 ? (
            <span className="badge badge-bad">{t("stock.out")}</span>
          ) : p.stock <= 5 ? (
            <span className="badge badge-warn">{t("stock.few", { n: p.stock })}</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
