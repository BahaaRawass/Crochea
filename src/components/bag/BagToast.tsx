import { Link } from "react-router-dom";
import type { BagNotice } from "../../hooks/useShoppingBag";
import "./BagToast.css";

/** "Added to cart ✓" message that floats up at the bottom of the screen. */
export default function BagToast({ notice, onClose }: { notice: BagNotice | null; onClose: () => void }) {
  return (
    <div className="bag-toast-area" role="status" aria-live="polite">
      {notice && (
        <div key={notice.id} className={`bag-toast${notice.error ? " bag-toast--error" : ""}`}>
          <span className="bag-toast__icon" aria-hidden="true">
            {notice.error ? "!" : "♥"}
          </span>
          <span className="bag-toast__text">{notice.text}</span>
          {notice.link && (
            <Link className="bag-toast__link" to={notice.link.to} onClick={onClose}>
              {notice.link.label}
            </Link>
          )}
          <button type="button" className="bag-toast__close" aria-label="Close message" onClick={onClose}>
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
