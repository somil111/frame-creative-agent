"use client";

import { useAgentChat } from "./hooks/useAgentChat";
import ChatThread from "./component/chat/chatThread";
import PromptInput from "./component/chat/PromptInput";

export default function HomePage() {
  const { thread, threads, activeId, ready, busy, sendPrompt, answerQuestion, resume, newChat, openChat } = useAgentChat();
  const waitingForInput = thread.messages.some(m => m.phase === "waiting_for_input");
  const history = threads.filter(t => t.messages.length > 0).sort((a, b) => b.updatedAt - a.updatedAt);
  const historyList = (
    <nav className="history-list" aria-label="Conversation history">
      {history.length === 0 && <p className="muted">Your conversations will appear here.</p>}
      {history.map(t => {
        const title = t.messages.find(m => m.role === "user")?.text || "Untitled conversation";
        return <button key={t.id} className={"history-item" + (t.id === activeId ? " selected" : "")}
          disabled={busy} aria-current={t.id === activeId ? "true" : undefined}
          onClick={() => openChat(t.id)} title={title}>{title}</button>;
      })}
    </nav>
  );

  return (
    <div className="workspace">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">F</span> Frame</div>
        <button className="new-chat" disabled={busy || !ready} onClick={newChat}>+ New conversation</button>
        <div className="sidebar-section">
          <span className="sidebar-label">CONVERSATIONS</span>
          {historyList}
        </div>
        <div className="sidebar-bottom">Product Engineering MVP<br /><small>fal Agent SDK</small></div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div><strong>Creative Agent</strong><p className="muted">AI media workspace</p></div>
          <a className="workspace-badge" href="/demo">Interactive preview ↗</a>
          <button className="mobile-new secondary" disabled={busy || !ready} onClick={newChat}>New chat</button>
        </header>
        <details className="mobile-history">
          <summary>Conversation history</summary>
          {historyList}
        </details>
        {!ready ? <div className="loading">Loading workspace...</div> :
          <ChatThread key={activeId} messages={thread.messages} busy={busy} onAnswer={answerQuestion} onResume={resume} />}
        <PromptInput busy={busy || waitingForInput || !ready} onSend={sendPrompt} />
      </main>
    </div>
  );
}

