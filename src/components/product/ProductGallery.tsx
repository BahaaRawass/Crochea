import { useState, type SyntheticEvent } from "react";
import { HeartButton } from "../home/HomeParts";
import { u } from "../home/layout";
import { box } from "../shop/place";

function markLoaded(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.dataset.loaded = "true";
}

function markIfLoaded(img: HTMLImageElement | null) {
  if (img?.complete && img.naturalWidth > 0) img.dataset.loaded = "true";
}

type ProductGalleryProps = {
  productId: number;
  name: string;
  images: string[];
};

/** Big photo card with the wishlist heart, and a row of thumbnails when there are more photos. */
export default function ProductGallery({ productId, name, images }: ProductGalleryProps) {
  const [selected, setSelected] = useState(0);
  const photo = images[selected] ?? images[0];
  const thumbnails = images.slice(0, 4);

  return (
    <section aria-label={`Photos of ${name}`}>
      <div className="product-photo-card" style={{ ...box(226, 204, 1.5, 620, 640), borderRadius: u(36) }}>
        <div className="product-photo" style={{ ...box(14, 14, 0, 592, 612), borderRadius: u(30) }}>
          {photo && <img key={photo} src={photo} alt={name} ref={markIfLoaded} onLoad={markLoaded} />}
        </div>
        <HeartButton productName={name} productId={productId} size={46.5} style={box(540, 36)} />
        <span className="product-sticker" style={box(30, 560, -4)}>
          Handmade with love
        </span>
      </div>

      {thumbnails.length > 1 && (
        <ul className="product-thumbs" style={{ ...box(222, 876), gap: u(20) }} aria-label="More photos">
          {thumbnails.map((src, index) => (
            <li key={src}>
              <button
                type="button"
                className="product-thumb"
                aria-label={`Show photo ${index + 1} of ${name}`}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
              >
                <img src={src} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Grey outline of the gallery while the product loads. */
export function ProductGallerySkeleton() {
  return (
    <div aria-hidden="true">
      <div className="product-photo-card" style={{ ...box(226, 204, 1.5, 620, 640), borderRadius: u(36) }}>
        <div className="product-photo" style={{ ...box(14, 14, 0, 592, 612), borderRadius: u(30) }} />
      </div>
    </div>
  );
}
