"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { io } from "socket.io-client";
import { API_URL } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { STATUS_BADGE, STATUS_LABELS } from "@/lib/ui";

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
      <main className="container container-narrow">
        <div className="empty">
          <h3>Hyr për të parë porositë</h3>
          <Link href="/login" className="btn btn-primary">Hyr</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container container-narrow">
      <h1>Porositë e mia</h1>
      <div className={`live${live ? " on" : ""}`}>
        <span className="live-dot" />
        {live ? "Statuset përditësohen live" : "Pa lidhje live"}
      </div>
      {!orders ? (
        <p className="muted">Duke ngarkuar...</p>
      ) : orders.length === 0 ? (
        <div className="empty">
          <h3>Nuk ke porosi ende</h3>
          <Link href="/products" className="btn btn-primary">Shiko produktet</Link>
        </div>
      ) : (
        orders.map((o) => (
          <div key={o._id} className="order-card">
            <div className="order-head">
              <strong>{new Date(o.createdAt).toLocaleString("sq-AL")}</strong>
              <span className={`badge ${STATUS_BADGE[o.status] ?? "badge-brand"}`}>
                {STATUS_LABELS[o.status] ?? o.status}
              </span>
            </div>
            <ul className="order-items">
              {o.items.map((i, idx) => (
                <li key={idx}>{i.title} × {i.qty} ({i.priceAtPurchase.toFixed(2)} €)</li>
              ))}
            </ul>
            <strong>Totali: {o.total.toFixed(2)} €</strong>
          </div>
        ))
      )}
    </main>
  );
}
