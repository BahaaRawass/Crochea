import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { fetchMyDisplayName, saveDesignToLibrary, uploadDesignImage } from "../../services/library";
import type { NewLibraryDesign } from "../../types/library";
import "./ShareDialog.css";

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 300;

type ShareDialogProps = {
  open: boolean;
  onClose: () => void;
  /** Picture shown in the pop-up while choosing a title. */
  previewUrl: string;
  /** Makes the picture that is uploaded (only when "Share" is pressed). */
  makeImage: () => Promise<Blob>;
  defaultTitle?: string;
  /** Everything else saved with the design (kind, prompt, colours, size…). */
  details: Omit<NewLibraryDesign, "title" | "description" | "image">;
};

/**
 * "Share to the Library" pop-up (Figma: "Share to Library pop-up"):
 * a title, a short description, then the design appears in the Library with the person's name.
 * Only open it for signed-in people (the database refuses others).
 */
export default function ShareDialog({ open, onClose, previewUrl, makeImage, defaultTitle = "", details }: ShareDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [title, setTitle] = useState(defaultTitle);
  const [description, setDescription] = useState("");
  const [creator, setCreator] = useState<string | null>(null);
  const [status, setStatus] = useState<"editing" | "sharing" | "shared">("editing");
  const [error, setError] = useState("");

  // Open / close the native dialog (it keeps keyboard focus inside and closes on Esc).
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetchMyDisplayName().then((name) => {
      if (active) setCreator(name);
    });
    return () => {
      active = false;
    };
  }, [open]);

  function close() {
    if (status === "sharing") return;
    onClose();
    // Ready for the next design.
    if (status === "shared") {
      setTitle(defaultTitle);
      setDescription("");
      setStatus("editing");
    }
    setError("");
  }

  async function share(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || status === "sharing") return;
    setStatus("sharing");
    setError("");
    try {
      const picture = await makeImage();
      const upload = await uploadDesignImage(picture, "library");
      if (!upload.url) throw upload.error ?? new Error("Upload failed");
      const { error: saveError } = await saveDesignToLibrary({ ...details, title, description, image: upload.url });
      if (saveError) throw saveError;
      setStatus("shared");
    } catch (problem) {
      console.error("Error sharing to the Library:\n", problem);
      setError("We couldn't share your design. Check your connection and try again.");
      setStatus("editing");
    }
  }

  return createPortal(
    <dialog
      ref={dialog}
      className="share-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        // A click on the dimmed page around the card closes it.
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="share-card">
        <button type="button" className="share-card__close" aria-label="Close" onClick={close} disabled={status === "sharing"}>
          ✕
        </button>
        <h2 id={titleId} className="share-card__heading">
          <span>{status === "shared" ? "Now in the" : "Share to the"}</span>
          Library
        </h2>

        <div className="share-card__top">
          <div className="share-card__photo">{previewUrl && <img src={previewUrl} alt="Your design" />}</div>
          {status === "shared" ? (
            <div className="share-card__intro">
              <p>
                <strong>“{title.trim()}”</strong> is in the Library. Everyone can see it now. 🎉
              </p>
              {creator && <span className="share-card__creator">by {creator}</span>}
            </div>
          ) : (
            <div className="share-card__intro">
              <p>Everyone can see shared designs. Your name is shown as the creator.</p>
              {creator && <span className="share-card__creator">by {creator}</span>}
            </div>
          )}
        </div>

        {status === "shared" ? (
          <div className="share-card__buttons">
            <button type="button" className="share-button share-button--outline" onClick={close}>
              Close
            </button>
            <Link className="share-button" to="/library" onClick={onClose}>
              See it in the Library
            </Link>
          </div>
        ) : (
          <form className="share-card__form" onSubmit={share}>
            <label className="share-field">
              <span className="share-field__label">
                Title <small>{title.length} / {TITLE_MAX}</small>
              </span>
              <input
                value={title}
                maxLength={TITLE_MAX}
                required
                placeholder="e.g. Pink tote with bows"
                onChange={(event) => setTitle(event.target.value)}
                disabled={status === "sharing"}
                autoFocus
              />
            </label>
            <label className="share-field">
              <span className="share-field__label">
                Description (optional) <small>{description.length} / {DESCRIPTION_MAX}</small>
              </span>
              <textarea
                value={description}
                maxLength={DESCRIPTION_MAX}
                rows={3}
                placeholder="A few words about your design"
                onChange={(event) => setDescription(event.target.value)}
                disabled={status === "sharing"}
              />
            </label>
            {error && (
              <p className="share-card__error" role="alert">
                {error}
              </p>
            )}
            <div className="share-card__buttons">
              <button type="button" className="share-button share-button--outline" onClick={close} disabled={status === "sharing"}>
                Cancel
              </button>
              <button type="submit" className="share-button" disabled={status === "sharing" || !title.trim()}>
                {status === "sharing" ? "Sharing…" : "✦ Share"}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
