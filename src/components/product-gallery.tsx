"use client";

import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/lib/discovery";

export function ProductGallery({ images }: { images: Product["images"] }) {
  const [selected, setSelected] = useState(0);
  const image = images[selected];

  return (
    <div className="detail-gallery">
      <div className="product-image detail-main-image" aria-live="polite">
        <Image src={image.src} alt={image.alt} fill sizes="(max-width: 767px) 92vw, 570px" />
      </div>
      {images.length > 1 && <div className="gallery-thumbnails" role="group" aria-label="Product images">
        {images.map(({ src, alt }, index) => <button key={src} type="button" aria-pressed={selected === index} aria-label={alt} onClick={() => setSelected(index)}>
          <Image src={src} alt="" width={76} height={58} />
        </button>)}
      </div>}
      <p className="metadata">Illustrative hardware photography</p>
    </div>
  );
}
