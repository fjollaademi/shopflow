"use client";

import { useState } from "react";
import Link from "next/link";
import { API_URL } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function AddToCartButton({ productId, stock }: { productId: string; stock: number }) {
  const { token, loading } = useAuth();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (stock <= 0) return <p>Nuk ka stok</p>;
  if (loading) return null;
  if (!token) return <Link href="/login">Hyr për të blerë</Link>;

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
      setMessage(res.ok ? "U shtua në shportë ✓" : data.error ?? "Gabim");
    } catch {
      setMessage("Nuk u lidh me serverin");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button onClick={add} disabled={busy}>{busy ? "Duke shtuar..." : "Shto në shportë"}</button>
      {message && <p>{message}</p>}
    </div>
  );
}
