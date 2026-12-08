import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import ShareDialog from "../components/share/ShareDialog";
import { useAuth } from "../hooks/useAuth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import {
  type Conversation,
  conversations,
  history,
  type Message,
  sendTurn,
  signImages,
  type Turn,
} from "../services/chat";
import "./AIPage.css";

// A first turn has no conversation URL until the server acknowledges it.
// Keep its request ID through a reload, including a lost success response.
function firstTurnKey(user: string) {
  return `crochea:first-turn:${user}`;
}
function readFirstTurn(user: string): Turn | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(firstTurnKey(user)) ?? "null");
    return typeof saved?.requestId === "string" && typeof saved?.message === "string"
      ? { requestId: saved.requestId, message: saved.message }
      : null;
  } catch {
    return null;
  }
}

function Thread(
  { user, chat, idea, initialError, onSaved }: {
    user: string;
    chat: string | null;
    idea: string;
    initialError: string;
    onSaved: (id?: string, error?: string) => void;
  },
) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState(idea);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(Boolean(chat));
  const [readError, setReadError] = useState("");
  const [error, setError] = useState(initialError);
  const [revision, reload] = useState(0);
  const [pending, setPending] = useState<Turn | null>(() => chat ? null : readFirstTurn(user));
  const active = useRef(false);
  const sending = useRef(false);
  const end = useRef<HTMLDivElement>(null);
  // The picture being shared to the Library (with what was asked for it).
  const [sharing, setSharing] = useState<{ url: string; prompt: string; key: string } | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  useEffect(() => {
    if (!chat) return;
    let current = true;
    async function load() {
      try {
        const rows = await history(user, chat!);
        if (current) {
          setMessages(rows);
          setLoading(false);
          setReadError(rows.length ? "" : "Conversation unavailable.");
        }
      } catch {
        if (current) {
          setReadError("Could not load this conversation.");
          setLoading(false);
        }
      }
    }
    void load();
    return () => {
      current = false;
    };
  }, [user, chat, revision]);

  useEffect(() => {
    let current = true;
    const refresh = () => {
      void signImages(messages).then((result) => {
        if (current) setUrls(result);
      }).catch(() => {
        if (current) setUrls({});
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
  }, [messages]);
  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);

  const last = messages.at(-1);
  const retry = last?.role === "user"
    ? { message: last.content, requestId: last.request_id, conversationId: chat! }
    : pending;
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending.current || loading || readError || (!retry && !draft.trim())) return;
    sending.current = true;
    setBusy(true);
    setError("");
    const turn = retry ??
      { message: draft.trim(), requestId: crypto.randomUUID(), ...(chat ? { conversationId: chat } : {}) };
    setPending(turn);
    try {
      if (!chat) {
        try {
          sessionStorage.setItem(firstTurnKey(user), JSON.stringify(turn));
        } catch { /* Storage can be disabled. The in-memory retry still uses the same ID. */ }
      }
      const result = await sendTurn(turn);
      if (!chat && result.id && readFirstTurn(user)?.requestId === turn.requestId) {
        sessionStorage.removeItem(firstTurnKey(user));
      }
      if (active.current) {
        if (result.error) setError(result.error);
        else {
          setDraft("");
          setPending(null);
        }
        if (chat && result.id) {
          setLoading(true);
          reload((v) => v + 1);
        }
        onSaved(result.id, result.error);
      } else {
        onSaved();
      }
    } catch {
      if (active.current) setError("Connection interrupted. Retry your message.");
    } finally {
      if (active.current) {
        setBusy(false);
        sending.current = false;
      }
    }
  }

  return (
    <section className="chat-thread" aria-label="Design conversation">
      <div className="chat-history" aria-live="polite">
        {loading && <p>Loading conversation…</p>}
        {readError && (
          <p role="alert">
            {readError} <button onClick={() => reload((v) => v + 1)}>Reload</button>
          </p>
        )}
        {!chat && !pending && (
          <div className="chat-empty">
            <h2>What would you like to crochet?</h2>
            <p>Describe a design, then tell me what you’d like to change.</p>
          </div>
        )}
        {messages.map((m) => (
          <article key={m.id} className={m.role === "user" ? "chat-user" : "chat-assistant"}>
            <strong>{m.role === "user" ? "You" : "Crochea"}</strong>
            <p>{m.content}</p>
            {m.image_path && (
              <figure>
                {urls[m.image_path]
                  ? <img src={urls[m.image_path]} alt={m.content} />
                  : (
                    <button onClick={() => reload((v) => v + 1)}>Reload image</button>
                  )}
                <figcaption>
                  Image {m.image_number}
                  {urls[m.image_path] && (
                    <button
                      type="button"
                      className="chat-share"
                      onClick={() => {
                        // What the person asked for: their last message before this picture.
                        const asked = messages
                          .slice(0, messages.indexOf(m))
                          .reverse()
                          .find((item) => item.role === "user");
                        setSharing({ url: urls[m.image_path!], prompt: asked?.content ?? m.content, key: m.image_path! });
                        setShareOpen(true);
                      }}
                    >
                      ✦ Share to Library
                    </button>
                  )}
                </figcaption>
              </figure>
            )}
          </article>
        ))}
        {pending && !messages.some((m) => m.request_id === pending.requestId) && (
          <article className="chat-user">
            <strong>You</strong>
            <p>{pending.message}</p>
          </article>
        )}
        <div ref={end} />
      </div>
      {sharing && (
        <ShareDialog
          key={sharing.key}
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          previewUrl={sharing.url}
          makeImage={async () => {
            const response = await fetch(sharing.url);
            if (!response.ok) throw new Error(`Image download failed (${response.status})`);
            return response.blob();
          }}
          details={{ kind: "ai", prompt: sharing.prompt }}
        />
      )}
      <form className="chat-composer" onSubmit={submit}>
        {error && <p role="alert">{error}</p>}
        {retry && !busy && !error && <p>This message is awaiting a reply. Retry to continue.</p>}
        <label htmlFor="chat-message">{retry ? "Pending message" : "Your message"}</label>
        <textarea
          id="chat-message"
          placeholder="Describe your idea or an edit…"
          rows={2}
          maxLength={2048}
          disabled={busy || Boolean(retry) || loading || Boolean(readError)}
          value={retry?.message ?? draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" disabled={busy || loading || Boolean(readError) || (!retry && !draft.trim())}>
          {busy ? "Working…" : retry ? "Retry message" : "Send message"}
        </button>
      </form>
    </section>
  );
}

function Studio({ user, idea }: { user: string; idea: string }) {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const chat = params.get("chat");
  const [list, setList] = useState<Conversation[]>([]);
  const [error, setError] = useState("");
  const [revision, refresh] = useState(0);
  const [fresh, start] = useState(0);
  useEffect(() => {
    let current = true;
    conversations(user).then((rows) => {
      if (current) {
        setList(rows);
        setError("");
      }
    }).catch(() => {
      if (current) setError("Could not load your chats.");
    });
    return () => {
      current = false;
    };
  }, [user, revision]);
  const saved = useCallback((id?: string, error?: string) => {
    refresh((v) => v + 1);
    if (id && (id !== chat || location.state?.turnError)) {
      setParams({ chat: id }, { replace: true, state: { turnError: error } });
    }
  }, [chat, setParams, location.state?.turnError]);
  return (
    <div className="chat-studio">
      <h1>Crochet design studio</h1>
      <div className="chat-layout">
        <aside>
          <h2>Your chats</h2>
          <button
            className="chat-new"
            onClick={() => {
              if (readFirstTurn(user)) sessionStorage.removeItem(firstTurnKey(user));
              start((v) => v + 1);
              setParams({});
            }}
          >
            New chat
          </button>
          {error && (
            <p role="alert">
              {error} <button onClick={() => refresh((v) => v + 1)}>Retry</button>
            </p>
          )}
          <nav aria-label="Conversations">
            {list.map((c) => (
              <button
                key={c.id}
                aria-current={chat === c.id ? "page" : undefined}
                onClick={() => setParams({ chat: c.id })}
              >
                {c.title}
              </button>
            ))}
          </nav>
        </aside>
        <Thread
          key={chat ?? `new-${fresh}`}
          user={user}
          chat={chat}
          idea={chat || fresh ? "" : idea}
          initialError={typeof location.state?.turnError === "string" ? location.state.turnError : ""}
          onSaved={saved}
        />
      </div>
    </div>
  );
}

export default function AIPage() {
  useDocumentTitle("Crochet design studio");
  const { Session, Loading, Error } = useAuth();
  const location = useLocation();
  if (Loading) return <p className="chat-studio">Loading your studio…</p>;
  if (Error) return <p className="chat-studio" role="alert">{Error}</p>;
  if (!Session) {
    return (
      <div className="chat-studio">
        <h1>Crochet design studio</h1>
        <Link to="/login">Sign in to open your chats</Link>
      </div>
    );
  }
  return (
    <Studio
      key={Session.user.id}
      user={Session.user.id}
      idea={typeof location.state?.idea === "string" ? location.state.idea : ""}
    />
  );
}
