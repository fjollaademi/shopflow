"use client";

import { useState } from "react";
import { toneClass } from "@/lib/ui";

export default function ProductThumb({
  title,
  category,
  image,
  small,
}: {
  title: string;
  category: string;
  image?: string;
  small?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const base = `thumb${small ? " thumb-sm" : ""}`;

  if (image && !failed) {
    return (
      <div className={base}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={title} loading="lazy" onError={() => setFailed(true)} />
      </div>
    );
  }
  return <div className={`${base} ${toneClass(category)}`}>{title.charAt(0)}</div>;
}
