import { toDataURL } from "qrcode";
import { useEffect, useState, type CSSProperties } from "react";

/** A QR code of `text`, so a laptop visitor can open this page on their phone. */
export default function QrCode({ text, style }: { text: string; style?: CSSProperties }) {
  const [image, setImage] = useState<{ text: string; url: string } | null>(null);

  useEffect(() => {
    let ignore = false;
    toDataURL(text, { margin: 1, width: 236, color: { dark: "#d9607a", light: "#fff0f3" } })
      .then((url) => {
        if (!ignore) setImage({ text, url });
      })
      .catch(() => undefined);
    return () => {
      ignore = true;
    };
  }, [text]);

  return (
    <span className="ar-qr__code" style={style}>
      {image?.text === text && <img src={image.url} alt="QR code that opens this page on your phone" />}
    </span>
  );
}
