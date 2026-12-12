import { useCallback, useEffect, useRef, useState, type SubmitEvent } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { ArrowUp, LoaderCircle, RotateCcw } from "lucide-react";
import ChatSidebar from "../components/chat/ChatSidebar";
import ChatImage from "../components/chat/ChatImage";
import { Inspiration, Sparkles, Yarn } from "../components/chat/StudioArt";
import { useChatImages } from "../hooks/useChatImages";
import { useAuth } from "../hooks/useAuth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import {
  type Conversation,
  conversations,
  history,
  type Message,
  sendTurn,
  type Turn,
} from "../services/chat";
import "./CreativeDesignStudio.css";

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
  const urls = useChatImages(messages);
  const [draft, setDraft] = useState(idea);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(Boolean(chat));
  const [readError, setReadError] = useState("");
  const [error, setError] = useState(initialError);
  const [revision, reload] = useState(0);
  const [pending, setPending] = useState<Turn | null>(() => chat ? null : readFirstTurn(user));
  const active = useRef(false);
  const sending = useRef(false);
  const scroller = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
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
    const pane = scroller.current;
    if (pane && (messages.length || pending)) pane.scrollTop = pane.scrollHeight;
  }, [messages, pending]);

  const last = messages.at(-1);
  const retry = last?.role === "user"
    ? { message: last.content, requestId: last.request_id, conversationId: chat! }
    : pending;
  async function submit(event: SubmitEvent<HTMLFormElement>) {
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

  const sendLabel = busy ? "Working…" : retry ? "Retry message" : "Send message";
  return (
    <section className="chat-thread" aria-label="Design conversation">
      <div className="chat-history" ref={scroller} aria-live="polite">
        {!chat && !pending ? (
          <Inspiration onPick={(prompt) => {
            setDraft(prompt);
            composer.current?.focus();
          }} />
        ) : (
          <div className="chat-messages">
            {loading && !messages.length && <p>Loading conversation…</p>}
            {readError && (
              <p role="alert">
                {readError} <button onClick={() => reload((v) => v + 1)}>Reload</button>
              </p>
            )}
            {messages.map((m, index) => m.role === "user" ? (
              <p key={m.id} className="chat-user"><span className="sr-only">You: </span>{m.content}</p>
            ) : (
              <article key={m.id} className="chat-answer">
                <span className="chat-avatar"><Yarn /></span>
                <div>
                  <strong>Crochea <Sparkles /></strong>
                  <p>{m.content}</p>
                  {m.image_path && (
                    <ChatImage
                      message={m}
                      url={urls && urls[m.image_path]}
                      prompt={messages[index - 1]?.content ?? m.content}
                      onReload={() => reload((v) => v + 1)}
                    />
                  )}
                </div>
              </article>
            ))}
            {pending && !messages.some((m) => m.request_id === pending.requestId) && (
              <p className="chat-user"><span className="sr-only">You: </span>{pending.message}</p>
            )}
            {busy && <p role="status">Crochea is working on your design…</p>}
          </div>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {retry && !busy && !error && !loading && <p>This message is awaiting a reply. Retry to continue.</p>}
      <form className="chat-composer" onSubmit={submit}>
        <Sparkles />
        <textarea
          ref={composer}
          aria-label={retry ? "Pending message" : "Your message"}
          placeholder="Describe a design or an edit…"
          rows={1}
          maxLength={2048}
          disabled={busy || Boolean(retry) || loading || Boolean(readError)}
          value={retry?.message ?? draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <button type="submit" aria-label={sendLabel} title={sendLabel}
          disabled={busy || loading || Boolean(readError) || (!retry && !draft.trim())}>
          {busy ? <LoaderCircle className="motion-safe:animate-spin" /> : retry
            ? <><RotateCcw size={17} /> Retry</> : <ArrowUp size={26} strokeWidth={2.5} />}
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
    <>
      <ChatSidebar
        list={list}
        chat={chat}
        error={error}
        onRetry={() => refresh((v) => v + 1)}
        onChanged={(id, title) => {
          setList((rows) => title
            ? rows.map((row) => row.id === id ? { ...row, title } : row)
            : rows.filter((row) => row.id !== id));
          refresh((v) => v + 1);
          if (!title && id === chat) {
            start((v) => v + 1);
            setParams({}, { replace: true });
          }
        }}
        onSelect={(id) => {
          if (id) {
            setParams({ chat: id });
          } else {
            if (readFirstTurn(user)) sessionStorage.removeItem(firstTurnKey(user));
            start((v) => v + 1);
            setParams({});
          }
        }}
      />
      <Thread
        key={chat ?? `new-${fresh}`}
        user={user}
        chat={chat}
        idea={chat || fresh ? "" : idea}
        initialError={typeof location.state?.turnError === "string" ? location.state.turnError : ""}
        onSaved={saved}
      />
    </>
  );
}

export default function CreativeDesignStudio() {
  useDocumentTitle("Creative Design Studio");
  const { Session, Loading, Error } = useAuth();
  const location = useLocation();
  const idea = typeof location.state?.idea === "string" ? location.state.idea : "";
  return (
    <div className="chat-studio">
      <h1><Sparkles /> Creative Design Studio <Sparkles /></h1>
      <div className="chat-layout">
        {Session ? (
          <Studio key={Session.user.id} user={Session.user.id} idea={idea} />
        ) : (
          <div className="chat-empty">
            <Yarn />
            {Loading ? <p>Loading your studio…</p> : Error ? <p role="alert">{Error}</p> : (
              <>
                <h2>What shall we crochet?</h2>
                <p>Sign in to create a design or pick up where you left off.</p>
                <Link className="chat-new" to="/login"
                  state={{ from: location.pathname + location.search, returnState: { idea } }}>
                  Sign in to open your chats
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
