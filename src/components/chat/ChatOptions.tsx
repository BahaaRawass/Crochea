import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { Trash2 } from "lucide-react";
import { changeChat, type Conversation } from "../../services/chat";

type Props = {
  chat: Conversation;
  onChanged: (id: string, title?: string) => void;
  onClose: () => void;
};

export default function ChatOptions({ chat, onChanged, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState(chat.title.replace(/[\r\n\t]+/g, " "));
  const [mode, setMode] = useState<"rename" | "delete" | "cleanup">("rename");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const rename = mode === "rename";
  const clean = title.trim();

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    element.querySelector("input")?.select();
    return () => element.close();
  }, []);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || (rename && (!clean || clean === chat.title))) return;
    setBusy(true);
    setError("");
    try {
      const result = await changeChat(chat.id, rename ? { action: "rename", title: clean } : { action: "delete" });
      if (mode !== "cleanup") onChanged(chat.id, result.title);
      if (result.cleanupPending) {
        setMode("cleanup");
        setError("Your chat was deleted, but some private images still need to be removed.");
      } else {
        onClose();
      }
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not update your chat. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      className="chat-options"
      aria-labelledby="chat-options-heading"
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (!busy && event.target === event.currentTarget) onClose();
      }}
    >
      <form onSubmit={submit}>
        <h2 id="chat-options-heading">{rename ? "Rename chat" : mode === "delete" ? "Delete chat?" : "Remove images"}</h2>
        {rename ? (
          <label>
            Chat name
            <input required maxLength={100} value={title} disabled={busy}
              onChange={(e) => setTitle(e.target.value)} />
          </label>
        ) : mode === "delete" && (
          <p>“<strong>{chat.title}</strong>” and all its messages and private images will be permanently deleted.
            Designs shared to the Library will stay there.</p>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="chat-options-actions">
          {rename && (
            <button type="button" className="chat-remove" disabled={busy} onClick={() => {
              setMode("delete");
              setError("");
            }}>
              <Trash2 size={16} /> Delete
            </button>
          )}
          <button type="button" disabled={busy} onClick={onClose}>{mode === "cleanup" ? "Close" : "Cancel"}</button>
          <button type="submit" className={rename ? "chat-save" : "chat-confirm"}
            disabled={busy || (rename && (!clean || clean === chat.title))}>
            {busy ? "Working…" : rename ? "Save" : mode === "delete" ? "Delete chat" : "Retry cleanup"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
