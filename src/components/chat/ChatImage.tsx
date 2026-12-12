import { useRef, useState } from "react";
import { Maximize2, Share2, X } from "lucide-react";
import ShareDialog from "../share/ShareDialog";
import type { Message } from "../../services/chat";

type ChatImageProps = {
  message: Message;
  url: string | null | undefined;
  prompt: string;
  onReload: () => void;
};

export default function ChatImage({ message, url, prompt, onReload }: ChatImageProps) {
  const preview = useRef<HTMLDialogElement>(null);
  const [sharing, setSharing] = useState(false);
  const [failedUrl, setFailedUrl] = useState<string>();
  const caption = `Image ${message.image_number}`;

  if (url === null) {
    return <div className="chat-picture" role="status">Loading image…</div>;
  }
  if (!url || failedUrl === url) {
    return (
      <button className="chat-picture" onClick={() => {
        setFailedUrl(undefined);
        onReload();
      }}>Reload image</button>
    );
  }

  return (
    <figure>
      <button className="chat-picture" aria-label={`Expand image ${message.image_number}`}
        onClick={() => preview.current?.showModal()}>
        <img src={url} alt={message.content} onError={() => setFailedUrl(url)} />
        <span><Maximize2 size={17} /></span>
      </button>
      <figcaption>
        {caption}
        <button className="chat-share" onClick={() => setSharing(true)}>
          <Share2 size={16} /> Share to Library
        </button>
      </figcaption>
      <dialog ref={preview} className="chat-preview" aria-label={caption}
        onClick={() => preview.current?.close()}>
        <img src={url} alt={message.content} />
        <button className="chat-close" aria-label="Close preview"><X /></button>
      </dialog>
      {sharing && (
        <ShareDialog
          open
          onClose={() => setSharing(false)}
          previewUrl={url}
          makeImage={async () => {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Image download failed (${response.status})`);
            return response.blob();
          }}
          details={{ kind: "ai", prompt }}
        />
      )}
    </figure>
  );
}
