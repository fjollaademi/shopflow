"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { API_URL, Product } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import ProductThumb from "@/components/ProductThumb";

interface CartItem {
  product: Product;
  qty: number;
}
interface Cart {
  items: CartItem[];
  total: number;
}

export default function CartPage() {
  const { token, loading } = useAuth();
  const { t, te, money } = useI18n();
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const request = useCallback(
    async (path: string, method = "GET", body?: object) => {
      setError("");
      try {
        const res = await fetch(`${API_URL}/api/cart${path}`, {
          method,
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: body ? JSON.stringify(body) : undefined,
        });
        const data = await res.json();
        if (!res.ok) {
          setError(te(data.error));
          return;
        }
        setCart(data);
      } catch {
        setError(t("err.server"));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token]
  );

  useEffect(() => {
    if (token) request("");
  }, [token, request]);

  async function checkout() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/orders/checkout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(te(data.error));
        return;
      }
      router.push("/orders");
    } catch {
      setError(t("err.server"));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return null;
  if (!token) {
    return (
      <main className="container container-narrow">
        <div className="empty">
          <h3>{t("cart.needLogin")}</h3>
          <Link href="/login" className="btn btn-primary">{t("nav.login")}</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <h1>{t("cart.title")}</h1>
      {error && <p className="alert">{error}</p>}
      {!cart ? (
        <p className="muted">{t("cart.loading")}</p>
      ) : cart.items.length === 0 ? (
        <div className="empty">
          <h3>{t("cart.emptyTitle")}</h3>
          <p className="muted">{t("cart.emptyText")}</p>
          <Link href="/products" className="btn btn-primary">{t("cart.shop")}</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="panel">
            {cart.items.map(({ product, qty }) => (
              <div key={product._id} className="cart-row">
                <ProductThumb small title={product.title} category={product.category} image={product.images?.[0]} />
                <div className="cart-info">
                  <strong>{product.title}</strong>
                  <span className="muted">{money(product.price)}</span>
                </div>
                <div className="qty">
                  <button disabled={qty <= 1} onClick={() => request(`/items/${product._id}`, "PATCH", { qty: qty - 1 })} aria-label={t("cart.dec")}>−</button>
                  <span>{qty}</span>
                  <button onClick={() => request(`/items/${product._id}`, "PATCH", { qty: qty + 1 })} aria-label={t("cart.inc")}>+</button>
                </div>
                <button className="btn btn-ghost" onClick={() => request(`/items/${product._id}`, "DELETE")}>{t("cart.remove")}</button>
              </div>
            ))}
          </div>
          <aside className="panel summary">
            <h2>{t("cart.summary")}</h2>
            <div className="summary-line">
              <span>{t("cart.total")}</span>
              <strong>{money(cart.total)}</strong>
            </div>
            <button className="btn btn-primary btn-block btn-lg" onClick={checkout} disabled={busy}>
              {busy ? t("cart.placing") : t("cart.checkout")}
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
