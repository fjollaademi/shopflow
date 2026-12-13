"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(name, email, password);
      router.push("/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gabim");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container">
      <div className="auth-card">
        <h1>Krijo llogari</h1>
        <p className="muted">Të duhen vetëm emri, emaili dhe një fjalëkalim.</p>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="name">Emri</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="password">Fjalëkalimi (min. 8 karaktere)</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
          </div>
          {error && <p className="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? "Duke krijuar..." : "Krijo llogari"}
          </button>
        </form>
        <p className="muted" style={{ marginTop: 20, marginBottom: 0 }}>
          Ke llogari? <Link href="/login">Hyr</Link>
        </p>
      </div>
    </main>
  );
}
