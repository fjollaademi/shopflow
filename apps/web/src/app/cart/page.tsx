"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { API_URL, Product } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toneClass } from "@/lib/ui";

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
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const request = useCallback(
    async (path: string, method = "GET", body?: object) => {
      setError("");
      const res = await fetch(`${API_URL}/api/cart${path}`, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gabim");
        return;
      }
      setCart(data);
    },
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
        setError(data.error ?? "Gabim");
        return;
      }
      router.push("/orders");
    } catch {
      setError("Nuk u lidh me serverin");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return null;
  if (!token) {
    return (
      <main className="container container-narrow">
        <div className="empty">
          <h3>Hyr për të parë shportën</h3>
          <Link href="/login" className="btn btn-primary">Hyr</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <h1>Shporta</h1>
      {error && <p className="alert">{error}</p>}
      {!cart ? (
        <p className="muted">Duke ngarkuar...</p>
      ) : cart.items.length === 0 ? (
        <div className="empty">
          <h3>Shporta është bosh</h3>
          <p className="muted">Shto një produkt për të filluar.</p>
          <Link href="/products" className="btn btn-primary">Shiko produktet</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="panel">
            {cart.items.map(({ product, qty }) => (
              <div key={product._id} className="cart-row">
                <div className={`thumb thumb-sm ${toneClass(product.category)}`}>{product.title.charAt(0)}</div>
                <div className="cart-info">
                  <strong>{product.title}</strong>
                  <span className="muted">{product.price.toFixed(2)} €</span>
                </div>
                <div className="qty">
                  <button disabled={qty <= 1} onClick={() => request(`/items/${product._id}`, "PATCH", { qty: qty - 1 })} aria-label="Zvogëlo sasinë">−</button>
                  <span>{qty}</span>
                  <button onClick={() => request(`/items/${product._id}`, "PATCH", { qty: qty + 1 })} aria-label="Rrit sasinë">+</button>
                </div>
                <button className="btn btn-ghost" onClick={() => request(`/items/${product._id}`, "DELETE")}>Hiq</button>
              </div>
            ))}
          </div>
          <aside className="panel summary">
            <h2>Përmbledhja</h2>
            <div className="summary-line">
              <span>Totali</span>
              <strong>{cart.total.toFixed(2)} €</strong>
            </div>
            <button className="btn btn-primary btn-block btn-lg" onClick={checkout} disabled={busy}>
              {busy ? "Duke porositur..." : "Porosit tani"}
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
