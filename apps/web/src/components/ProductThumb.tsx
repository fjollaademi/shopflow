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
  const hasImage = Boolean(image) && !failed;

  // Madhësia vendoset këtu, kështu asnjë CSS tjetër nuk e prish
  const box: React.CSSProperties = small
    ? { position: "relative", overflow: "hidden", width: 56, height: 56, flex: "none" }
    : { position: "relative", overflow: "hidden", width: "100%", height: 0, paddingBottom: "100%" };

  return (
    <div className={`thumb${hasImage ? "" : ` ${toneClass(category)}`}`} style={box}>
      {hasImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={title}
          loading="lazy"
          onError={() => setFailed(true)}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 50%",
            display: "block",
          }}
        />
      ) : (
        <span
          className="thumb-letter"
          style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}
        >
          {title.charAt(0)}
        </span>
      )}
    </div>
  );
}
