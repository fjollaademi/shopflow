"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { API_URL } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface Order {
  _id: string;
  total: number;
  status: string;
  createdAt: string;
  items: { title: string; qty: number; priceAtPurchase: number }[];
}

export default function OrdersPage() {
  const { token, loading } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/api/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setOrders)
      .catch(() => setOrders([]));
  }, [token]);

  if (loading) return null;
  if (!token) {
    return (
      <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
        <p>Duhet të hysh. <Link href="/login">Hyr</Link></p>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 24 }}>
      <h1>Porositë e mia</h1>
      {!orders ? (
        <p>Duke ngarkuar...</p>
      ) : orders.length === 0 ? (
        <p>Nuk ke porosi ende.</p>
      ) : (
        orders.map((o) => (
          <div key={o._id} style={{ border: "1px solid #333", borderRadius: 8, padding: 16, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{new Date(o.createdAt).toLocaleString("sq-AL")}</strong>
              <span>{o.status}</span>
            </div>
            <ul>
              {o.items.map((i, idx) => (
                <li key={idx}>
                  {i.title} × {i.qty} ({i.priceAtPurchase.toFixed(2)} €)
                </li>
              ))}
            </ul>
            <strong>Totali: {o.total.toFixed(2)} €</strong>
          </div>
        ))
      )}
    </main>
  );
}
