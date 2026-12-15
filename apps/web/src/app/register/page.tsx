"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export default function RegisterPage() {
  const { register } = useAuth();
  const { t, te } = useI18n();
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
      setError(err instanceof TypeError ? t("err.server") : te(err instanceof Error ? err.message : undefined));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container">
      <div className="auth-card">
        <h1>{t("auth.register.title")}</h1>
        <p className="muted">{t("auth.register.sub")}</p>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="name">{t("auth.name")}</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
          </div>
          <div className="field">
            <label htmlFor="email">{t("auth.email")}</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="password">{t("auth.passwordMin")}</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
          </div>
          {error && <p className="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? t("auth.creating") : t("auth.register.title")}
          </button>
        </form>
        <p className="muted" style={{ marginTop: 20, marginBottom: 0 }}>
          {t("auth.haveAccount")} <Link href="/login">{t("nav.login")}</Link>
        </p>
      </div>
    </main>
  );
}
