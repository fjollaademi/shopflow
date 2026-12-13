"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { io } from "socket.io-client";
import { API_URL } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface Order {
  _id: string;
  total: number;
  status: string;
  createdAt: string;
  items: { title: string; qty: number; priceAtPurchase: number }[];
}

const LABELS: Record<string, string> = {
  pending: "Në pritje",
  paid: "Paguar",
  shipped: "Dërguar",
  cancelled: "Anuluar",
};

export default function OrdersPage() {
  const { token, loading } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/api/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setOrders)
      .catch(() => setOrders([]));

    const socket = io(API_URL, { auth: { token } });
    socket.on("connect", () => setLive(true));
    socket.on("disconnect", () => setLive(false));
    socket.on("order:status", ({ id, status }: { id: string; status: string }) => {
      setOrders((prev) => prev && prev.map((o) => (o._id === id ? { ...o, status } : o)));
    });
    return () => {
      socket.disconnect();
    };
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
      <p style={{ color: live ? "limegreen" : "#999" }}>{live ? "● Live" : "○ Pa lidhje live"}</p>
      {!orders ? (
        <p>Duke ngarkuar...</p>
      ) : orders.length === 0 ? (
        <p>Nuk ke porosi ende.</p>
      ) : (
        orders.map((o) => (
          <div key={o._id} style={{ border: "1px solid #333", borderRadius: 8, padding: 16, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
              <strong>{new Date(o.createdAt).toLocaleString("sq-AL")}</strong>
              <span>{LABELS[o.status] ?? o.status}</span>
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
