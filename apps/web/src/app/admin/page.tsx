"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { API_URL, Product } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { io } from "socket.io-client";

interface AdminOrder {
  _id: string;
  total: number;
  status: string;
  createdAt: string;
  user?: { name: string; email: string };
  items: { title: string; qty: number }[];
}
interface Stats {
  revenueByDay: { _id: string; revenue: number; orders: number }[];
  topProducts: { _id: string; qty: number; revenue: number }[];
  lowStock: { _id: string; title: string; stock: number }[];
}

const STATUSES = ["pending", "paid", "shipped", "cancelled"];
const box = { border: "1px solid #e3e6ec", borderRadius: 8, padding: 16, marginBottom: 24 } as const;

export default function AdminPage() {
  const { user, token, loading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", description: "", price: "", stock: "", category: "" });

  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  const loadAll = useCallback(async () => {
    const h = { Authorization: `Bearer ${token}` };
    const [s, o, p] = await Promise.all([
      fetch(`${API_URL}/api/admin/stats`, { headers: h }).then((r) => r.json()),
      fetch(`${API_URL}/api/admin/orders`, { headers: h }).then((r) => r.json()),
      fetch(`${API_URL}/api/products?limit=50`).then((r) => r.json()),
    ]);
    setStats(s);
    setOrders(Array.isArray(o) ? o : []);
    setProducts(p.items ?? []);
  }, [token]);

  useEffect(() => {
    if (token && user?.role === "admin") loadAll().catch(() => setError("Nuk u ngarkuan të dhënat"));
  }, [token, user, loadAll]);
useEffect(() => {
  if (!token || user?.role !== "admin") return;
  const socket = io(API_URL, { auth: { token } });
  socket.on("order:new", () => loadAll());
  return () => {
    socket.disconnect();
  };
}, [token, user, loadAll]);
  async function setStatus(id: string, status: string) {
    setError("");
    const res = await fetch(`${API_URL}/api/admin/orders/${id}/status`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ status }),
    });
    if (!res.ok) setError((await res.json()).error ?? "Gabim");
    loadAll();
  }

  async function addProduct(e: FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch(`${API_URL}/api/products`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        title: form.title,
        description: form.description,
        price: Number(form.price),
        stock: Number(form.stock),
        category: form.category,
      }),
    });
    if (!res.ok) {
      setError("Produkti nuk u shtua (kontrollo fushat)");
      return;
    }
    setForm({ title: "", description: "", price: "", stock: "", category: "" });
    loadAll();
  }

  async function removeProduct(id: string) {
    if (!confirm("Të fshihet produkti?")) return;
    await fetch(`${API_URL}/api/products/${id}`, { method: "DELETE", headers });
    loadAll();
  }

  if (loading) return null;
  if (!user || user.role !== "admin") {
    return (
      <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
        <p>Kjo faqe është vetëm për adminin. <Link href="/login">Hyr</Link></p>
        <p style={{ color: "#5d6678" }}>Nëse je bërë admin te Atlas, dil dhe hyr përsëri.</p>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1>Paneli i adminit</h1>
      {error && <p style={{ color: "tomato" }}>{error}</p>}

      <section style={box}>
        <h2>Statistika</h2>
        {!stats ? (
          <p>Duke ngarkuar...</p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            <div>
              <h3>Të ardhurat për ditë</h3>
              {stats.revenueByDay.length === 0 ? (
                <p style={{ color: "#5d6678" }}>Asnjë porosi e paguar ende.</p>
              ) : (
                stats.revenueByDay.map((d) => (
                  <div key={d._id}>{d._id}: <strong>{d.revenue.toFixed(2)} €</strong> ({d.orders})</div>
                ))
              )}
            </div>
            <div>
              <h3>Më të shiturat</h3>
              {stats.topProducts.map((p) => (
                <div key={p._id}>{p._id}: {p.qty} copë</div>
              ))}
            </div>
            <div>
              <h3>Stok i ulët (≤ 5)</h3>
              {stats.lowStock.length === 0 ? (
                <p style={{ color: "#5d6678" }}>Asnjë.</p>
              ) : (
                stats.lowStock.map((p) => <div key={p._id}>{p.title}: {p.stock}</div>)
              )}
            </div>
          </div>
        )}
      </section>

      <section style={box}>
        <h2>Porositë</h2>
        {orders.length === 0 && <p>Asnjë porosi.</p>}
        {orders.map((o) => (
          <div key={o._id} style={{ display: "flex", justifyContent: "space-between", gap: 16, borderBottom: "1px solid #e3e6ec", padding: "10px 0" }}>
            <div>
              <strong>{o.user?.name ?? "?"}</strong> ({o.user?.email})
              <div style={{ color: "#5d6678" }}>
                {new Date(o.createdAt).toLocaleString("sq-AL")} · {o.items.map((i) => `${i.title} ×${i.qty}`).join(", ")}
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <strong>{o.total.toFixed(2)} €</strong>
              <select
                value={o.status}
                disabled={o.status === "cancelled"}
                onChange={(e) => setStatus(o._id, e.target.value)}
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        ))}
      </section>

      <section style={box}>
        <h2>Produktet</h2>
        <form onSubmit={addProduct} style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          <input placeholder="Titulli" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <input placeholder="Përshkrimi" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input placeholder="Çmimi" type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required style={{ width: 90 }} />
          <input placeholder="Stoku" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required style={{ width: 80 }} />
          <input placeholder="Kategoria" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
          <button type="submit">Shto</button>
        </form>
        {products.map((p) => (
          <div key={p._id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #e3e6ec" }}>
            <span>{p.title} · {p.category} · {p.price.toFixed(2)} € · stok {p.stock}</span>
            <button onClick={() => removeProduct(p._id)}>Fshi</button>
          </div>
        ))}
      </section>
    </main>
  );
}
