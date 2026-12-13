"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { API_URL, Product } from "@/lib/api";
import { useAuth } from "@/lib/auth";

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
      <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
        <p>Duhet të hysh për të parë shportën. <Link href="/login">Hyr</Link></p>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
      <h1>Shporta</h1>
      {error && <p style={{ color: "tomato" }}>{error}</p>}
      {!cart ? (
        <p>Duke ngarkuar...</p>
      ) : cart.items.length === 0 ? (
        <p>Shporta është bosh. <Link href="/products">Shiko produktet</Link></p>
      ) : (
        <>
          {cart.items.map(({ product, qty }) => (
            <div
              key={product._id}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #333", padding: "12px 0" }}
            >
              <div>
                <strong>{product.title}</strong>
                <div>{product.price.toFixed(2)} €</div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button disabled={qty <= 1} onClick={() => request(`/items/${product._id}`, "PATCH", { qty: qty - 1 })}>−</button>
                <span>{qty}</span>
                <button onClick={() => request(`/items/${product._id}`, "PATCH", { qty: qty + 1 })}>+</button>
                <button onClick={() => request(`/items/${product._id}`, "DELETE")}>Hiq</button>
              </div>
            </div>
          ))}
          <h2 style={{ marginTop: 24 }}>Totali: {cart.total.toFixed(2)} €</h2>
          <button onClick={checkout} disabled={busy}>
            {busy ? "Duke porositur..." : "Porosit tani"}
          </button>
        </>
      )}
    </main>
  );
}
