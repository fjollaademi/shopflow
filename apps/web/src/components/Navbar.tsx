"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { t } = useI18n();
  const path = usePathname();

  const item = (href: string, label: string) => {
    const active = href === "/" ? path === "/" : path.startsWith(href);
    return (
      <Link href={href} className={`nav-link${active ? " active" : ""}`}>
        {label}
      </Link>
    );
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="brand">
          <span className="brand-mark">S</span>
          ShopFlow
        </Link>
        <nav className="nav-links">
          {item("/", t("nav.home"))}
          {item("/products", t("nav.products"))}
          {loading ? null : user ? (
            <>
              {user.role === "admin" && item("/admin", t("nav.admin"))}
              {item("/orders", t("nav.orders"))}
              {item("/cart", t("nav.cart"))}
              <span className="avatar" title={user.email}>
                {user.name.charAt(0).toUpperCase()}
              </span>
              <button className="btn btn-ghost" onClick={logout}>{t("nav.logout")}</button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">{t("nav.login")}</Link>
              <Link href="/register" className="btn btn-primary">{t("nav.register")}</Link>
            </>
          )}
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
}
