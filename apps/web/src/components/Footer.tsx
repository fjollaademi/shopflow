"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export default function Footer() {
  const { t } = useI18n();
  const { lat, lon } = SITE;
  const bbox = [lon - 0.012, lat - 0.007, lon + 0.012, lat + 0.007].join("%2C");
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`;
  const mapLink = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;

  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <Link href="/" className="brand">
            <span className="brand-mark">S</span>
            {SITE.name}
          </Link>
          <p className="muted small" style={{ marginTop: 12, maxWidth: "32ch" }}>{t("footer.about")}</p>
        </div>

        <div>
          <h3>{t("footer.shop")}</h3>
          <ul className="footer-links">
            <li><Link href="/products">{t("nav.products")}</Link></li>
            <li><Link href="/products?category=electronics">{t("cat.electronics")}</Link></li>
            <li><Link href="/products?category=computers">{t("cat.computers")}</Link></li>
            <li><Link href="/products?category=fashion">{t("cat.fashion")}</Link></li>
          </ul>
        </div>

        <div>
          <h3>{t("footer.contact")}</h3>
          <ul className="footer-links">
            <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><a href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phone}</a></li>
            <li>{SITE.address}, {SITE.city}, {SITE.country}</li>
            <li className="muted">{t("footer.hours")}</li>
          </ul>
          <h3 style={{ marginTop: 20 }}>{t("footer.account")}</h3>
          <ul className="footer-links">
            <li><Link href="/login">{t("nav.login")}</Link></li>
            <li><Link href="/orders">{t("nav.orders")}</Link></li>
            <li><Link href="/cart">{t("nav.cart")}</Link></li>
          </ul>
        </div>

        <div>
          <h3>{t("footer.visit")}</h3>
          <div className="map-wrap">
            <iframe src={mapSrc} title="Map" loading="lazy" />
          </div>
          <a href={mapLink} target="_blank" rel="noreferrer" className="small">{t("footer.openMap")}</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {SITE.name}. {t("footer.rights")}</span>
        <span>{t("footer.demo")}</span>
      </div>
    </footer>
  );
}
