"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export default function LoginPage() {
  const { login } = useAuth();
  const { t, te } = useI18n();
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
      setError(err instanceof TypeError ? t("err.server") : te(err instanceof Error ? err.message : undefined));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container">
      <div className="auth-card">
        <h1>{t("auth.login.title")}</h1>
        <p className="muted">{t("auth.login.sub")}</p>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="email">{t("auth.email")}</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="password">{t("auth.password")}</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <p className="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? t("auth.loggingIn") : t("auth.login.title")}
          </button>
        </form>
        <p className="muted" style={{ marginTop: 20, marginBottom: 0 }}>
          {t("auth.noAccount")} <Link href="/register">{t("nav.register")}</Link>
        </p>
      </div>
    </main>
  );
}
