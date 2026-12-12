import { useRef, useState, useSyncExternalStore } from "react";
import { Ellipsis, MessageCircle, PanelLeft, Plus, X } from "lucide-react";
import ChatOptions from "./ChatOptions";
import { useChatImages } from "../../hooks/useChatImages";
import type { Conversation } from "../../services/chat";

const compact = window.matchMedia("(max-width: 1023px)");
function watchViewport(update: () => void) {
  compact.addEventListener("change", update);
  return () => compact.removeEventListener("change", update);
}

function groupedChats(list: Conversation[]) {
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  const today = midnight.getTime();
  const yesterday = midnight.setDate(midnight.getDate() - 1);
  const week = midnight.setDate(midnight.getDate() - 6);
  const groups: Record<string, Conversation[]> = {};
  for (const chat of list) {
    const date = Date.parse(chat.updated_at);
    const label = date >= today ? "Today" : date >= yesterday ? "Yesterday"
      : date >= week ? "Last 7 days" : "Older";
    (groups[label] ??= []).push(chat);
  }
  return groups;
}

type SidebarProps = {
  list: Conversation[];
  chat: string | null;
  error: string;
  onRetry: () => void;
  onSelect: (id?: string) => void;
  onChanged: (id: string, title?: string) => void;
};

export default function ChatSidebar({ list, chat, error, onRetry, onSelect, onChanged }: SidebarProps) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<Conversation | null>(null);
  const mobile = useSyncExternalStore(watchViewport, () => compact.matches);
  const previews = useChatImages(list);

  function select(id?: string) {
    drawer.current?.close();
    onSelect(id);
  }

  const sidebar = (
    <aside className="chat-sidebar">
      <div className="chat-sidebar-head">
        <h2>My chats</h2>
        {mobile && (
          <button className="chat-close" aria-label="Close chats" onClick={() => drawer.current?.close()}>
            <X />
          </button>
        )}
        <button className="chat-new" onClick={() => select()}><Plus size={22} /> New chat</button>
      </div>
      <nav aria-label="Conversations">
        {error && <p role="alert">{error} <button onClick={onRetry}>Retry</button></p>}
        {Object.entries(groupedChats(list)).map(([group, rows]) => (
          <section key={group}>
            <h3>{group}</h3>
            {rows.map((row) => {
              const { id, title, image_path } = row;
              const url = image_path && previews?.[image_path];
              return (
                <div key={id} className="chat-item">
                  <button className="chat-row" aria-current={chat === id ? "page" : undefined}
                    title={title} onClick={() => select(id)}>
                    <span className="chat-thumb">
                      {url ? <img src={url} loading="lazy" alt="" /> : <MessageCircle size={19} />}
                    </span>
                    <span className="chat-title">{title}</span>
                  </button>
                  <button className="chat-more" aria-label={`Rename or delete ${title}`}
                    aria-haspopup="dialog" title="Rename or delete chat" onClick={() => setEditing(row)}>
                    <Ellipsis size={19} />
                  </button>
                </div>
              );
            })}
          </section>
        ))}
      </nav>
    </aside>
  );

  const options = editing && (
    <ChatOptions chat={editing} onClose={() => setEditing(null)} onChanged={(id, title) => {
      if (!title && chat === id) drawer.current?.close();
      onChanged(id, title);
    }} />
  );
  if (!mobile) return <>{sidebar}{options}</>;
  return (
    <>
      <div className="chat-mobile">
        <button aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}>
          <PanelLeft size={18} /> My chats
        </button>
        <button onClick={() => select()}><Plus size={17} /> New chat</button>
      </div>
      <dialog
        ref={drawer}
        aria-label="My chats"
        className="chat-drawer"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        {sidebar}
      </dialog>
      {options}
    </>
  );
}
