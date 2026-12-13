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
    <main style={{ maxWidth: 380, margin: "40px auto", padding: 24 }}>
      <h1>Regjistrohu</h1>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <input placeholder="Emri" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Fjalëkalimi (min. 8 karaktere)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        {error && <p style={{ color: "tomato" }}>{error}</p>}
        <button type="submit" disabled={busy}>{busy ? "Duke krijuar..." : "Krijo llogari"}</button>
      </form>
      <p style={{ marginTop: 16 }}>
        Ke llogari? <Link href="/login">Hyr</Link>
      </p>
    </main>
  );
}
