"use client";

import Link from "next/link";
import type { Product } from "@/lib/api";
import ProductThumb from "./ProductThumb";
import AddToCartButton from "./AddToCartButton";
import { useI18n } from "@/lib/i18n";

export default function ProductDetail({ product }: { product: Product }) {
  const { t, tc, money } = useI18n();
  return (
    <main className="container">
      <Link href="/products" className="back">{t("detail.back")}</Link>
      <div className="detail">
        <ProductThumb title={product.title} category={product.category} image={product.images?.[0]} />
        <div>
          <p className="muted small">{tc(product.category)}</p>
          <h1>{product.title}</h1>
          <p className="muted">{product.description || t("detail.noDesc")}</p>
          <span className="price detail-price">{money(product.price)}</span>
          <p>
            {product.stock <= 0 ? (
              <span className="badge badge-bad">{t("stock.out")}</span>
            ) : product.stock <= 5 ? (
              <span className="badge badge-warn">{t("stock.left", { n: product.stock })}</span>
            ) : (
              <span className="badge badge-ok">{t("stock.in")}</span>
            )}
          </p>
          <AddToCartButton productId={product._id} stock={product.stock} />
        </div>
      </div>
    </main>
  );
}
