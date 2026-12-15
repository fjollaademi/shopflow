"use client";

import { useState } from "react";
import Link from "next/link";
import { API_URL } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export default function AddToCartButton({ productId, stock }: { productId: string; stock: number }) {
  const { token, loading } = useAuth();
  const { t, te } = useI18n();
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  if (stock <= 0) return null;
  if (loading) return null;
  if (!token) return <Link href="/login" className="btn btn-primary btn-lg">{t("cart.loginToBuy")}</Link>;

  async function add() {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/api/cart/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ productId, qty: 1 }),
      });
      const data = await res.json();
      setOk(res.ok);
      setMessage(res.ok ? t("cart.added") : te(data.error));
    } catch {
      setOk(false);
      setMessage(t("err.server"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button className="btn btn-primary btn-lg" onClick={add} disabled={busy}>
        {busy ? t("cart.adding") : t("cart.add")}
      </button>
      {message &&
        (ok ? (
          <p className="notice">{message} <Link href="/cart">{t("cart.view")}</Link></p>
        ) : (
          <p className="alert" style={{ marginTop: 12 }}>{message}</p>
        ))}
    </div>
  );
}
