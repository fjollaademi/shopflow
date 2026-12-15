"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { io } from "socket.io-client";
import { API_URL } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { STATUS_BADGE } from "@/lib/ui";

interface Order {
  _id: string;
  total: number;
  status: string;
  createdAt: string;
  items: { title: string; qty: number; priceAtPurchase: number }[];
}

export default function OrdersPage() {
  const { token, loading } = useAuth();
  const { t, locale, money } = useI18n();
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
          <h3>{t("orders.needLogin")}</h3>
          <Link href="/login" className="btn btn-primary">{t("nav.login")}</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container container-narrow">
      <h1>{t("orders.title")}</h1>
      <div className={`live${live ? " on" : ""}`}>
        <span className="live-dot" />
        {live ? t("orders.live") : t("orders.offline")}
      </div>
      {!orders ? (
        <p className="muted">{t("cart.loading")}</p>
      ) : orders.length === 0 ? (
        <div className="empty">
          <h3>{t("orders.emptyTitle")}</h3>
          <Link href="/products" className="btn btn-primary">{t("cart.shop")}</Link>
        </div>
      ) : (
        orders.map((o) => (
          <div key={o._id} className="order-card">
            <div className="order-head">
              <strong>{new Date(o.createdAt).toLocaleString(locale)}</strong>
              <span className={`badge ${STATUS_BADGE[o.status] ?? "badge-brand"}`}>
                {t(`status.${o.status}`)}
              </span>
            </div>
            <ul className="order-items">
              {o.items.map((i, idx) => (
                <li key={idx}>{i.title} × {i.qty} ({money(i.priceAtPurchase)})</li>
              ))}
            </ul>
            <strong>{t("cart.total")}: {money(o.total)}</strong>
          </div>
        ))
      )}
    </main>
  );
}
