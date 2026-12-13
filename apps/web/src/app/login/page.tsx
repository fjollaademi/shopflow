"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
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
        <h1>Hyr</h1>
        <p className="muted">Hyr për të parë shportën dhe porositë e tua.</p>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="password">Fjalëkalimi</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <p className="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? "Duke hyrë..." : "Hyr"}
          </button>
        </form>
        <p className="muted" style={{ marginTop: 20, marginBottom: 0 }}>
          Nuk ke llogari? <Link href="/register">Regjistrohu</Link>
        </p>
      </div>
    </main>
  );
}
