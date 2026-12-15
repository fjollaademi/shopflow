"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { io } from "socket.io-client";
import { API_URL, Product } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import ProductThumb from "@/components/ProductThumb";
import { STATUS_BADGE, STATUS_LABELS } from "@/lib/ui";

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
const EMPTY_FORM = { title: "", description: "", price: "", stock: "", category: "", image: "" };

export default function AdminPage() {
  const { user, token, loading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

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
    if (token && user?.role === "admin") loadAll().catch(() => setError("Could not load data"));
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
    if (!res.ok) setError((await res.json()).error ?? "Error");
    loadAll();
  }

  async function updateProduct(id: string, patch: object) {
    setError("");
    const res = await fetch(`${API_URL}/api/products/${id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(patch),
    });
    if (!res.ok) setError("Change was not saved (check the values)");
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
        images: form.image ? [form.image] : [],
      }),
    });
    if (!res.ok) {
      setError("Product was not added (check the fields)");
      return;
    }
    setForm(EMPTY_FORM);
    loadAll();
  }

  async function removeProduct(id: string) {
    if (!confirm("Delete this product?")) return;
    await fetch(`${API_URL}/api/products/${id}`, { method: "DELETE", headers });
    loadAll();
  }

  if (loading) return null;
  if (!user || user.role !== "admin") {
    return (
      <main className="container container-narrow">
        <div className="empty">
          <h3>This page is for admins only</h3>
          <p className="muted">If you were just made an admin, log out and log in again.</p>
          <Link href="/login" className="btn btn-primary">Log in</Link>
        </div>
      </main>
    );
  }

  const days = stats ? [...stats.revenueByDay].reverse() : [];
  const maxRevenue = Math.max(1, ...days.map((d) => d.revenue));
  const maxQty = Math.max(1, ...(stats?.topProducts.map((p) => p.qty) ?? [1]));
  const totalRevenue = days.reduce((s, d) => s + d.revenue, 0);
  const pending = orders.filter((o) => o.status === "pending").length;

  return (
    <main className="container">
      <h1>Admin dashboard</h1>
      {error && <p className="alert">{error}</p>}

      <div className="stats">
        <div className="stat">
          <p className="muted small">Revenue (14 days)</p>
          <p className="stat-value">{totalRevenue.toFixed(2)} €</p>
        </div>
        <div className="stat">
          <p className="muted small">Total orders</p>
          <p className="stat-value">{orders.length}</p>
        </div>
        <div className="stat">
          <p className="muted small">Pending</p>
          <p className="stat-value">{pending}</p>
        </div>
        <div className="stat">
          <p className="muted small">Low stock</p>
          <p className="stat-value">{stats?.lowStock.length ?? 0}</p>
        </div>
      </div>

      <div className="admin-grid">
        <section className="card">
          <h2>Revenue per day</h2>
          {days.length === 0 ? (
            <p className="muted">No paid orders yet. Set an order's status to "Paid".</p>
          ) : (
            <div className="bars">
              {days.map((d) => (
                <div key={d._id} className="bar-col" title={`${d._id}: ${d.revenue.toFixed(2)} €`}>
                  <span className="bar-label">{Math.round(d.revenue)}€</span>
                  <div className="bar" style={{ height: `${(d.revenue / maxRevenue) * 100}%` }} />
                  <span className="bar-label">{d._id.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="card">
          <h2>Best sellers</h2>
          {!stats || stats.topProducts.length === 0 ? (
            <p className="muted">No sales yet.</p>
          ) : (
            <div className="rank">
              {stats.topProducts.map((p) => (
                <div key={p._id} className="rank-row">
                  <div className="rank-top">
                    <span>{p._id}</span>
                    <strong>{p.qty} sold</strong>
                  </div>
                  <div className="rank-track">
                    <div className="rank-fill" style={{ width: `${(p.qty / maxQty) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <h2>Orders</h2>
        {orders.length === 0 ? (
          <p className="muted">No orders.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td>
                      <strong>{o.user?.name ?? "?"}</strong>
                      <div className="muted small">{o.user?.email}</div>
                    </td>
                    <td className="muted">{o.items.map((i) => `${i.title} ×${i.qty}`).join(", ")}</td>
                    <td className="muted small">{new Date(o.createdAt).toLocaleString("en-GB")}</td>
                    <td><strong>{o.total.toFixed(2)} €</strong></td>
                    <td>
                      <div style={{ display: "grid", gap: 6, justifyItems: "start" }}>
                        <span className={`badge ${STATUS_BADGE[o.status] ?? "badge-brand"}`}>
                          {STATUS_LABELS[o.status] ?? o.status}
                        </span>
                        <select
                          value={o.status}
                          disabled={o.status === "cancelled"}
                          onChange={(e) => setStatus(o._id, e.target.value)}
                          aria-label="Change status"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Products</h2>
        <form onSubmit={addProduct} style={{ marginBottom: 24 }}>
          <div className="form-row">
            <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
            <input placeholder="Price (€)" type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            <input placeholder="Stock" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
          </div>
          <div className="form-row">
            <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input placeholder="Image URL (optional)" type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            <button type="submit" className="btn btn-primary">Add product</button>
          </div>
        </form>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th></th>
                <th>Product</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Image URL</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td style={{ width: 60 }}>
                    <ProductThumb small title={p.title} category={p.category} image={p.images?.[0]} />
                  </td>
                  <td>
                    <strong>{p.title}</strong>
                    <div className="muted small">{p.category}</div>
                  </td>
                  <td>{p.price.toFixed(2)} €</td>
                  <td>
                    <input
                      key={`${p._id}-${p.stock}`}
                      className="cell-sm"
                      type="number"
                      min="0"
                      defaultValue={p.stock}
                      aria-label="Stock"
                      onBlur={(e) => {
                        const v = Number(e.target.value);
                        if (v >= 0 && v !== p.stock) updateProduct(p._id, { stock: v });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      key={`${p._id}-${p.images?.[0] ?? ""}`}
                      className="cell-url"
                      type="url"
                      placeholder="https://..."
                      defaultValue={p.images?.[0] ?? ""}
                      aria-label="Image URL"
                      onBlur={(e) => {
                        const v = e.target.value.trim();
                        if (v !== (p.images?.[0] ?? "")) updateProduct(p._id, { images: v ? [v] : [] });
                      }}
                    />
                  </td>
                  <td>
                    <button className="btn btn-ghost" onClick={() => removeProduct(p._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
