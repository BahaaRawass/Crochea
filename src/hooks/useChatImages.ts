import { useEffect, useState } from "react";
import { signImages, type Message } from "../services/chat";

// Chat history and sidebar previews both use private, one-hour URLs.
export function useChatImages(rows: Pick<Message, "image_path">[]) {
  const [signed, setSigned] = useState<{
    rows: typeof rows;
    urls: Record<string, string>;
  }>();
  useEffect(() => {
    let current = true;
    const refresh = () => {
      void signImages(rows)
        .then((result) => {
          if (current) setSigned({ rows, urls: result });
        })
        .catch(() => {
          if (current) setSigned({ rows, urls: {} });
        });
    };
    refresh();
    const timer = window.setInterval(refresh, 50 * 60 * 1000);
    window.addEventListener("focus", refresh);
    return () => {
      current = false;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [rows]);
  return signed?.rows === rows ? signed.urls : null;
}
