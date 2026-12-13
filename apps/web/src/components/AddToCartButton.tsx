"use client";

import { useState } from "react";
import Link from "next/link";
import { API_URL } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function AddToCartButton({ productId, stock }: { productId: string; stock: number }) {
  const { token, loading } = useAuth();
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  if (stock <= 0) return null;
  if (loading) return null;
  if (!token) return <Link href="/login" className="btn btn-primary btn-lg">Hyr për të blerë</Link>;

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
      setMessage(res.ok ? "U shtua në shportë." : data.error ?? "Gabim");
    } catch {
      setOk(false);
      setMessage("Nuk u lidh me serverin");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button className="btn btn-primary btn-lg" onClick={add} disabled={busy}>
        {busy ? "Duke shtuar..." : "Shto në shportë"}
      </button>
      {message &&
        (ok ? (
          <p className="notice">{message} <Link href="/cart">Shiko shportën</Link></p>
        ) : (
          <p className="alert" style={{ marginTop: 12 }}>{message}</p>
        ))}
    </div>
  );
}
