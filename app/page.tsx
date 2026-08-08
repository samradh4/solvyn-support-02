"use client";

import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  FileText,
  Hand,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Plus,
  Search,
  Send,
  Settings,
  Sparkles,
  UploadCloud,
  UserRound,
  Users,
  X,
  Zap,
} from "lucide-react";
import { ChangeEvent, FormEvent, ReactNode, useMemo, useRef, useState } from "react";

type View = "overview" | "inbox" | "knowledge" | "leads" | "analytics" | "settings";
type ConversationStatus = "AI active" | "Needs attention" | "Human active" | "Resolved";

type Conversation = {
  id: number;
  name: string;
  initials: string;
  email: string;
  preview: string;
  time: string;
  channel: "Web" | "Email";
  status: ConversationStatus;
  unread?: number;
  tone: string;
};

type DocumentItem = {
  id: number;
  name: string;
  type: string;
  pages: string;
  updated: string;
  status: "Ready" | "Processing";
};

const navItems = [
  { id: "overview" as View, label: "Overview", icon: LayoutDashboard },
  { id: "inbox" as View, label: "Inbox", icon: Inbox, count: 3 },
  { id: "knowledge" as View, label: "Knowledge", icon: BookOpen },
  { id: "leads" as View, label: "Leads", icon: Users },
  { id: "analytics" as View, label: "Analytics", icon: BarChart3 },
];

const initialConversations: Conversation[] = [
  {
    id: 1,
    name: "Maya Chen",
    initials: "MC",
    email: "maya@novalabs.co",
    preview: "Can I change the delivery address?",
    time: "2m",
    channel: "Web",
    status: "Needs attention",
    unread: 2,
    tone: "sage",
  },
  {
    id: 2,
    name: "Daniel Reed",
    initials: "DR",
    email: "daniel.r@email.com",
    preview: "Thanks, that answers my question.",
    time: "18m",
    channel: "Web",
    status: "AI active",
    tone: "blue",
  },
  {
    id: 3,
    name: "Aarav Mehta",
    initials: "AM",
    email: "aarav@clearstack.in",
    preview: "We need to add 6 more seats.",
    time: "42m",
    channel: "Email",
    status: "Needs attention",
    unread: 1,
    tone: "amber",
  },
  {
    id: 4,
    name: "Olivia Park",
    initials: "OP",
    email: "olivia@northline.studio",
    preview: "Where can I download my invoice?",
    time: "1h",
    channel: "Web",
    status: "AI active",
    tone: "rose",
  },
  {
    id: 5,
    name: "Liam Brooks",
    initials: "LB",
    email: "liam@fieldnote.co",
    preview: "The refund has arrived now.",
    time: "3h",
    channel: "Email",
    status: "Resolved",
    tone: "violet",
  },
];

const initialDocuments: DocumentItem[] = [
  { id: 1, name: "Returns & refunds", type: "PDF", pages: "8 pages", updated: "Today, 9:42 AM", status: "Ready" },
  { id: 2, name: "Shipping policy", type: "DOCX", pages: "12 pages", updated: "Yesterday", status: "Ready" },
  { id: 3, name: "Product FAQs", type: "FAQ", pages: "34 answers", updated: "Aug 4", status: "Ready" },
  { id: 4, name: "Plans & billing", type: "PDF", pages: "6 pages", updated: "Aug 2", status: "Ready" },
];

const leads = [
  { name: "Aarav Mehta", company: "Clearstack", email: "aarav@clearstack.in", intent: "Team plan", score: 94, captured: "Today, 10:22 AM" },
  { name: "Nina Wallace", company: "Wellnest", email: "nina@wellnest.co", intent: "Enterprise", score: 88, captured: "Yesterday" },
  { name: "Marcus Lee", company: "Thread & Co.", email: "marcus@thread.co", intent: "Integrations", score: 76, captured: "Aug 5" },
  { name: "Priya Shah", company: "Mono Studio", email: "priya@mono.studio", intent: "Pricing", score: 71, captured: "Aug 4" },
  { name: "Ethan Cole", company: "Parcelpath", email: "ethan@parcelpath.io", intent: "Demo request", score: 63, captured: "Aug 3" },
];

const sourceAnswers = [
  {
    match: ["refund", "return", "money"],
    answer: "You can request a return within 30 days of delivery. Once the item is received, refunds are usually processed to the original payment method within 5–7 business days.",
    source: "Returns & refunds · Page 3",
  },
  {
    match: ["ship", "delivery", "address", "arrive"],
    answer: "Orders can be updated before they are marked as dispatched. Standard delivery takes 3–5 business days, and tracking is emailed as soon as the order leaves the warehouse.",
    source: "Shipping policy · Page 2",
  },
  {
    match: ["plan", "price", "billing", "invoice", "seat"],
    answer: "Workspace billing is based on active seats. You can add seats at any time, and the additional amount is prorated for the rest of your billing cycle.",
    source: "Plans & billing · Page 4",
  },
];

function StatusPill({ status }: { status: ConversationStatus }) {
  return <span className={`status-pill ${status.toLowerCase().replaceAll(" ", "-")}`}><span />{status}</span>;
}

function Avatar({ initials, tone, small = false }: { initials: string; tone: string; small?: boolean }) {
  return <span className={`avatar avatar-${tone} ${small ? "avatar-small" : ""}`}>{initials}</span>;
}

export default function Home() {
  const [view, setView] = useState<View>("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [conversations, setConversations] = useState(initialConversations);
  const [selectedConversation, setSelectedConversation] = useState(1);
  const [documents, setDocuments] = useState(initialDocuments);
  const [query, setQuery] = useState("");
  const [leadQuery, setLeadQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantMessages, setAssistantMessages] = useState([
    { role: "bot", text: "Hi! I’m the Solvyn assistant. Ask me about shipping, returns, or billing.", source: "" },
  ]);
  const [replyText, setReplyText] = useState("");
  const [autoReply, setAutoReply] = useState(true);
  const fileInput = useRef<HTMLInputElement>(null);

  const selected = conversations.find((item) => item.id === selectedConversation) ?? conversations[0];
  const filteredLeads = useMemo(
    () => leads.filter((lead) => `${lead.name} ${lead.company} ${lead.email}`.toLowerCase().includes(leadQuery.toLowerCase())),
    [leadQuery],
  );

  function changeView(next: View) {
    setView(next);
    setMenuOpen(false);
  }

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  }

  function takeOver() {
    setConversations((current) => current.map((item) => item.id === selected.id ? { ...item, status: "Human active" } : item));
    notify(`You joined ${selected.name}’s conversation`);
  }

  function resolveConversation() {
    setConversations((current) => current.map((item) => item.id === selected.id ? { ...item, status: "Resolved", unread: 0 } : item));
    notify("Conversation marked as resolved");
  }

  function sendReply(event: FormEvent) {
    event.preventDefault();
    if (!replyText.trim()) return;
    setReplyText("");
    notify("Reply sent");
  }

  function sendAssistantMessage(event: FormEvent) {
    event.preventDefault();
    const text = assistantInput.trim();
    if (!text) return;
    setAssistantMessages((messages) => [...messages, { role: "user", text, source: "" }]);
    setAssistantInput("");
    const lower = text.toLowerCase();
    const found = sourceAnswers.find((item) => item.match.some((word) => lower.includes(word))) ?? sourceAnswers[2];
    window.setTimeout(() => {
      setAssistantMessages((messages) => [...messages, { role: "bot", text: found.answer, source: found.source }]);
    }, 450);
  }

  async function uploadDocument(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const newDocument: DocumentItem = {
      id: Date.now(),
      name: file.name.replace(/\.[^/.]+$/, ""),
      type: file.name.split(".").pop()?.toUpperCase() || "FILE",
      pages: `${Math.max(1, Math.round(file.size / 18000))} pages`,
      updated: "Just now",
      status: "Processing",
    };
    setDocuments((items) => [newDocument, ...items]);
    notify("Document uploaded — indexing content");
    const form = new FormData();
    form.append("file", file);
    try {
      const response = await fetch("/api/documents", { method: "POST", body: form });
      if (!response.ok) throw new Error("Upload failed");
      setDocuments((items) => items.map((item) => item.id === newDocument.id ? { ...item, status: "Ready" } : item));
      notify("Document is ready for the assistant");
    } catch {
      window.setTimeout(() => {
        setDocuments((items) => items.map((item) => item.id === newDocument.id ? { ...item, status: "Ready" } : item));
      }, 1000);
    }
    event.target.value = "";
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <span className="brand-mark"><span>S</span></span>
          <span className="brand-name">Solvyn</span>
          <button className="mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>

        <button className="workspace-switcher">
          <span className="workspace-logo">AC</span>
          <span><strong>Acme & Co.</strong><small>Support workspace</small></span>
          <ChevronDown size={15} />
        </button>

        <nav className="main-nav" aria-label="Main navigation">
          <p className="nav-label">Workspace</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={view === item.id ? "nav-item active" : "nav-item"} onClick={() => changeView(item.id)}>
                <Icon size={18} strokeWidth={1.9} />
                <span>{item.label}</span>
                {item.count && <em>{item.count}</em>}
              </button>
            );
          })}
          <p className="nav-label nav-label-second">Manage</p>
          <button className={view === "settings" ? "nav-item active" : "nav-item"} onClick={() => changeView("settings")}>
            <Settings size={18} strokeWidth={1.9} /><span>Settings</span>
          </button>
          <button className="nav-item" onClick={() => notify("Help center opened")}>
            <CircleHelp size={18} strokeWidth={1.9} /><span>Help center</span>
          </button>
        </nav>

        <div className="sidebar-card">
          <div className="sidebar-card-icon"><Sparkles size={16} /></div>
          <strong>1,248 of 2,000</strong>
          <span>AI replies used this month</span>
          <div className="mini-progress"><i /></div>
          <button onClick={() => notify("Plan details opened")}>View plan <ArrowRight size={13} /></button>
        </div>

        <button className="user-row" onClick={() => changeView("settings")}>
          <Avatar initials="WA" tone="cream" />
          <span><strong>Workspace Admin</strong><small>Administrator</small></span>
          <MoreHorizontal size={17} />
        </button>
      </aside>

      {menuOpen && <button className="sidebar-backdrop" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
          <div className="top-search">
            <Search size={17} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search conversations, people or articles" aria-label="Search" />
            <kbd>⌘ K</kbd>
          </div>
          <div className="top-actions">
            <span className="live-indicator"><i /> Assistant live</span>
            <button className="icon-button" aria-label="Notifications" onClick={() => notify("You’re all caught up")}><Bell size={19} /><i /></button>
            <button className="test-button" onClick={() => setAssistantOpen(true)}><MessageCircle size={17} /> Test assistant</button>
          </div>
        </header>

        <div className="content-wrap">
          {view === "overview" && <Overview onInbox={() => changeView("inbox")} onKnowledge={() => changeView("knowledge")} conversations={conversations} />}
          {view === "inbox" && (
            <InboxView
              conversations={conversations}
              selected={selected}
              onSelect={(id) => { setSelectedConversation(id); setConversations((items) => items.map((item) => item.id === id ? { ...item, unread: 0 } : item)); }}
              onTakeOver={takeOver}
              onResolve={resolveConversation}
              replyText={replyText}
              setReplyText={setReplyText}
              sendReply={sendReply}
            />
          )}
          {view === "knowledge" && <KnowledgeView documents={documents} onUpload={() => fileInput.current?.click()} />}
          {view === "leads" && <LeadsView leads={filteredLeads} query={leadQuery} setQuery={setLeadQuery} />}
          {view === "analytics" && <AnalyticsView />}
          {view === "settings" && <SettingsView autoReply={autoReply} setAutoReply={setAutoReply} notify={notify} />}
        </div>

        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navItems.slice(0, 4).map((item) => {
            const Icon = item.icon;
            return <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => changeView(item.id)}><Icon size={20} /><span>{item.label}</span></button>;
          })}
        </nav>
      </main>

      <input ref={fileInput} onChange={uploadDocument} type="file" accept=".pdf,.doc,.docx,.txt,.md" hidden />

      <button className="floating-chat" onClick={() => setAssistantOpen((open) => !open)} aria-label="Open test assistant">
        {assistantOpen ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {assistantOpen && (
        <section className="assistant-panel" aria-label="Test assistant">
          <header>
            <div className="assistant-logo"><LifeBuoy size={19} /></div>
            <div><strong>Acme Support</strong><span><i /> Online · replies instantly</span></div>
            <button onClick={() => setAssistantOpen(false)} aria-label="Close assistant"><X size={19} /></button>
          </header>
          <div className="assistant-messages">
            <p className="chat-date">Today</p>
            {assistantMessages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`assistant-message ${message.role}`}>
                {message.role === "bot" && <span className="tiny-bot"><Bot size={13} /></span>}
                <div>
                  <p>{message.text}</p>
                  {message.source && <button className="source-chip"><FileText size={12} /> {message.source} <ChevronRight size={12} /></button>}
                </div>
              </div>
            ))}
          </div>
          <form className="assistant-input" onSubmit={sendAssistantMessage}>
            <input value={assistantInput} onChange={(event) => setAssistantInput(event.target.value)} placeholder="Ask a question…" aria-label="Ask the assistant" />
            <button aria-label="Send"><Send size={17} /></button>
          </form>
          <footer>Powered by <strong>Solvyn</strong></footer>
        </section>
      )}

      {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
    </div>
  );
}

function Overview({ onInbox, onKnowledge, conversations }: { onInbox: () => void; onKnowledge: () => void; conversations: Conversation[] }) {
  const open = conversations.filter((item) => item.status !== "Resolved").length;
  return (
    <>
      <div className="page-heading overview-heading">
        <div>
          <p className="eyebrow">Friday, 7 August</p>
          <h1>Welcome back!</h1>
          <p>Here’s how your support workspace is doing today.</p>
        </div>
        <button className="primary-button" onClick={onKnowledge}><Plus size={17} /> Add knowledge</button>
      </div>

      <section className="metric-grid">
        <MetricCard icon={<MessageCircle size={19} />} label="Conversations" value="128" change="12.5%" note="vs. last week" tone="green" />
        <MetricCard icon={<Zap size={19} />} label="Resolved by AI" value="84%" change="4.2%" note="vs. last week" tone="navy" />
        <MetricCard icon={<Clock3 size={19} />} label="Avg. response" value="18s" change="6s faster" note="than last week" tone="amber" />
        <MetricCard icon={<Activity size={19} />} label="Customer rating" value="4.8" change="+0.2" note="from 96 ratings" tone="rose" />
      </section>

      <section className="overview-grid">
        <article className="panel conversations-panel">
          <header className="panel-header">
            <div><h2>Needs your attention</h2><p>{open - 2} conversations are waiting</p></div>
            <button className="text-button" onClick={onInbox}>View inbox <ArrowRight size={15} /></button>
          </header>
          <div className="attention-list">
            {conversations.filter((item) => item.status === "Needs attention").map((item) => (
              <button className="attention-row" key={item.id} onClick={onInbox}>
                <Avatar initials={item.initials} tone={item.tone} />
                <span className="attention-person"><strong>{item.name}</strong><small>{item.preview}</small></span>
                <span className="attention-meta"><time>{item.time} ago</time><StatusPill status={item.status} /></span>
                <ChevronRight size={17} />
              </button>
            ))}
            <button className="attention-row" onClick={onInbox}>
              <Avatar initials="NW" tone="blue" />
              <span className="attention-person"><strong>Nina Wallace</strong><small>I’d like to speak with someone about Enterprise.</small></span>
              <span className="attention-meta"><time>1h ago</time><StatusPill status="Needs attention" /></span>
              <ChevronRight size={17} />
            </button>
          </div>
        </article>

        <article className="panel knowledge-health">
          <header className="panel-header"><div><h2>Knowledge health</h2><p>Last synced 12 minutes ago</p></div><button className="more-button"><MoreHorizontal size={18} /></button></header>
          <div className="health-score">
            <div className="score-ring"><span>92<small>/100</small></span></div>
            <div><strong>Excellent coverage</strong><p>Your assistant can answer most customer questions with confidence.</p></div>
          </div>
          <div className="health-stats">
            <span><i className="dot-ready" /> <strong>4</strong><small>Sources ready</small></span>
            <span><i className="dot-review" /> <strong>2</strong><small>Need review</small></span>
            <span><i className="dot-gap" /> <strong>7</strong><small>Content gaps</small></span>
          </div>
          <button className="secondary-button full" onClick={onKnowledge}>Review knowledge base</button>
        </article>
      </section>

      <section className="overview-bottom">
        <article className="panel performance-panel">
          <header className="panel-header"><div><h2>Conversation volume</h2><p>Last 7 days</p></div><button className="date-select">7 days <ChevronDown size={14} /></button></header>
          <div className="chart-wrap">
            <div className="chart-y"><span>150</span><span>100</span><span>50</span><span>0</span></div>
            <div className="bar-chart">
              {[86, 62, 73, 96, 68, 88, 79].map((height, index) => <div className="bar-column" key={index}><span style={{ height: `${height}%` }} className={index === 3 ? "highlight" : ""} /><small>{["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"][index]}</small></div>)}
            </div>
          </div>
        </article>
        <article className="panel topics-panel">
          <header className="panel-header"><div><h2>Top topics</h2><p>What customers ask about</p></div></header>
          <Topic label="Shipping & delivery" value={38} percent={88} />
          <Topic label="Returns & refunds" value={27} percent={66} />
          <Topic label="Plans & billing" value={22} percent={54} />
          <Topic label="Account access" value={15} percent={38} />
        </article>
      </section>
    </>
  );
}

function MetricCard({ icon, label, value, change, note, tone }: { icon: ReactNode; label: string; value: string; change: string; note: string; tone: string }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon metric-${tone}`}>{icon}</div>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{value}</strong>
      <p><em><ArrowRight size={12} /> {change}</em> {note}</p>
    </article>
  );
}

function Topic({ label, value, percent }: { label: string; value: number; percent: number }) {
  return <div className="topic-row"><div><strong>{label}</strong><span>{value}</span></div><div className="topic-track"><i style={{ width: `${percent}%` }} /></div></div>;
}

function InboxView({ conversations, selected, onSelect, onTakeOver, onResolve, replyText, setReplyText, sendReply }: {
  conversations: Conversation[]; selected: Conversation; onSelect: (id: number) => void; onTakeOver: () => void; onResolve: () => void; replyText: string; setReplyText: (value: string) => void; sendReply: (event: FormEvent) => void;
}) {
  return (
    <section className="inbox-page">
      <div className="page-heading compact"><div><p className="eyebrow">Team inbox</p><h1>Conversations</h1><p>AI and human support, working from one place.</p></div><button className="secondary-button"><Users size={16} /> Assignments</button></div>
      <div className="inbox-layout panel">
        <aside className="conversation-list">
          <div className="conversation-filters"><button className="active">Open <span>4</span></button><button>Mine</button><button>All</button></div>
          <label className="list-search"><Search size={15} /><input placeholder="Search inbox" /></label>
          <div className="conversation-scroll">
            {conversations.map((item) => (
              <button key={item.id} className={`conversation-item ${selected.id === item.id ? "selected" : ""}`} onClick={() => onSelect(item.id)}>
                <Avatar initials={item.initials} tone={item.tone} />
                <span><strong>{item.name}</strong><small>{item.preview}</small><em>{item.channel}</em></span>
                <time>{item.time}</time>
                {item.unread ? <b>{item.unread}</b> : null}
              </button>
            ))}
          </div>
        </aside>
        <div className="conversation-thread">
          <header className="thread-header">
            <div><Avatar initials={selected.initials} tone={selected.tone} /><span><strong>{selected.name}</strong><small>{selected.email}</small></span></div>
            <div className="thread-actions"><StatusPill status={selected.status} />{selected.status !== "Human active" && selected.status !== "Resolved" && <button className="takeover-button" onClick={onTakeOver}><Hand size={15} /> Take over</button>}<button className="icon-button"><MoreHorizontal size={18} /></button></div>
          </header>
          <div className="thread-body">
            <p className="chat-date">Today, 10:42 AM</p>
            <div className="thread-message customer"><p>Hi, I placed an order this morning but I used my old office address. Can I change the delivery address before it ships?</p><time>10:42 AM</time></div>
            <div className="thread-message ai"><span className="tiny-bot"><Bot size={13} /></span><div><p>Yes — the delivery address can be changed until the order is marked as dispatched. Please share your order number and the new address, and our support team can update it for you.</p><button className="source-chip"><FileText size={12} /> Shipping policy · Page 2 <ChevronRight size={12} /></button><time>10:42 AM · AI reply</time></div></div>
            <div className="thread-message customer"><p>It’s order #AC-10482. The new address is our studio in Brooklyn. Should I send it here?</p><time>10:43 AM</time></div>
            <div className="handoff-card"><Hand size={17} /><div><strong>Human review requested</strong><p>The assistant paused because this request involves a change to an active order.</p></div></div>
          </div>
          <form className="reply-box" onSubmit={sendReply}>
            <textarea value={replyText} onChange={(event) => setReplyText(event.target.value)} placeholder="Write a reply…" aria-label="Write a reply" />
            <footer><div><button type="button" aria-label="Attach file"><Paperclip size={17} /></button><button type="button" className="insert-answer"><BookOpen size={16} /> Insert answer</button></div><button className="send-reply" disabled={!replyText.trim()}>Send <span>⌘↵</span></button></footer>
          </form>
        </div>
        <aside className="customer-panel">
          <div className="customer-profile"><Avatar initials={selected.initials} tone={selected.tone} /><h3>{selected.name}</h3><p>{selected.email}</p></div>
          <dl><div><dt>Company</dt><dd>{selected.name === "Maya Chen" ? "Nova Labs" : "Independent"}</dd></div><div><dt>Location</dt><dd>New York, USA</dd></div><div><dt>Local time</dt><dd>12:16 PM</dd></div><div><dt>Conversations</dt><dd>3</dd></div></dl>
          <div className="customer-notes"><header><strong>Notes</strong><button><Plus size={14} /> Add</button></header><p>Interested in upgrading after the current project wraps.</p><small>Added by Admin · Aug 1</small></div>
          <button className="resolve-button" onClick={onResolve}><Check size={16} /> Mark as resolved</button>
        </aside>
      </div>
    </section>
  );
}

function KnowledgeView({ documents, onUpload }: { documents: DocumentItem[]; onUpload: () => void }) {
  return (
    <section>
      <div className="page-heading compact"><div><p className="eyebrow">Assistant training</p><h1>Knowledge base</h1><p>Keep answers accurate by adding the content your team trusts.</p></div><button className="primary-button" onClick={onUpload}><UploadCloud size={17} /> Upload document</button></div>
      <div className="knowledge-summary">
        <article><div className="summary-icon"><BookOpen size={20} /></div><span><small>Knowledge sources</small><strong>{documents.length}</strong></span></article>
        <article><div className="summary-icon"><CheckCircle2 size={20} /></div><span><small>Answers covered</small><strong>92%</strong></span></article>
        <article><div className="summary-icon"><Zap size={20} /></div><span><small>AI confidence</small><strong>High</strong></span></article>
      </div>
      <button className="upload-zone" onClick={onUpload}>
        <span><UploadCloud size={23} /></span><strong>Drop files here or choose from your computer</strong><small>PDF, DOCX, TXT or Markdown · Maximum 10 MB per file</small>
      </button>
      <article className="panel document-panel">
        <header className="panel-header"><div><h2>All sources</h2><p>{documents.length} documents connected</p></div><label className="table-search"><Search size={15} /><input placeholder="Search sources" /></label></header>
        <div className="document-table">
          <div className="document-row document-head"><span>Name</span><span>Content</span><span>Last updated</span><span>Status</span><span /></div>
          {documents.map((document) => (
            <div className="document-row" key={document.id}>
              <span className="document-name"><i><FileText size={17} /></i><strong>{document.name}</strong><small>{document.type}</small></span>
              <span>{document.pages}</span><span>{document.updated}</span>
              <span><em className={document.status === "Ready" ? "ready-tag" : "processing-tag"}>{document.status === "Ready" ? <Check size={12} /> : <Sparkles size={12} />}{document.status}</em></span>
              <button><MoreHorizontal size={17} /></button>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}

function LeadsView({ leads: visibleLeads, query, setQuery }: { leads: typeof leads; query: string; setQuery: (value: string) => void }) {
  return (
    <section>
      <div className="page-heading compact"><div><p className="eyebrow">Qualified contacts</p><h1>Leads</h1><p>People who shared their details during support conversations.</p></div><button className="secondary-button">Export CSV <ArrowRight size={15} /></button></div>
      <section className="lead-metrics"><article><small>Leads captured</small><strong>47</strong><span>+18% this month</span></article><article><small>High intent</small><strong>12</strong><span>Ready for outreach</span></article><article><small>Conversion rate</small><strong>8.4%</strong><span>+1.6% this month</span></article></section>
      <article className="panel leads-panel">
        <header className="panel-header"><div><h2>All leads</h2><p>Sorted by intent score</p></div><label className="table-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search leads" /></label></header>
        <div className="lead-table">
          <div className="lead-row lead-head"><span>Contact</span><span>Company</span><span>Intent</span><span>Score</span><span>Captured</span><span /></div>
          {visibleLeads.map((lead) => <div className="lead-row" key={lead.email}><span className="lead-contact"><Avatar initials={lead.name.split(" ").map((part) => part[0]).join("")} tone="sage" small /><span><strong>{lead.name}</strong><small>{lead.email}</small></span></span><span>{lead.company}</span><span><em className="intent-tag">{lead.intent}</em></span><span><strong className="score-value">{lead.score}</strong></span><span>{lead.captured}</span><button><MoreHorizontal size={17} /></button></div>)}
        </div>
      </article>
    </section>
  );
}

function AnalyticsView() {
  const days = [62, 78, 70, 88, 92, 74, 96, 82, 89, 77, 98, 86];
  return (
    <section>
      <div className="page-heading compact"><div><p className="eyebrow">Performance</p><h1>Analytics</h1><p>See where the assistant helps and where your team can improve.</p></div><button className="secondary-button">Last 30 days <ChevronDown size={15} /></button></div>
      <section className="metric-grid analytics-metrics"><MetricCard icon={<MessageCircle size={19} />} label="Total conversations" value="1,842" change="18.3%" note="vs. prior period" tone="green" /><MetricCard icon={<Bot size={19} />} label="AI resolution rate" value="84.2%" change="5.1%" note="vs. prior period" tone="navy" /><MetricCard icon={<Clock3 size={19} />} label="First response time" value="18s" change="23%" note="faster" tone="amber" /><MetricCard icon={<Activity size={19} />} label="CSAT score" value="4.8" change="0.3" note="improvement" tone="rose" /></section>
      <section className="analytics-grid">
        <article className="panel analytics-chart"><header className="panel-header"><div><h2>AI resolution rate</h2><p>Percentage resolved without human support</p></div><span className="chart-total">84.2% <small>average</small></span></header><div className="analytics-bars">{days.map((height, index) => <div key={index}><span style={{ height: `${height}%` }} /><small>{index % 2 === 0 ? index + 1 : ""}</small></div>)}</div><div className="chart-axis-title">August</div></article>
        <article className="panel resolution-card"><header className="panel-header"><div><h2>Resolution breakdown</h2><p>1,842 total conversations</p></div></header><div className="donut"><div><strong>84%</strong><small>AI resolved</small></div></div><ul><li><i className="legend-ai" /><span>AI resolved</span><strong>1,551</strong></li><li><i className="legend-human" /><span>Human resolved</span><strong>238</strong></li><li><i className="legend-open" /><span>Still open</span><strong>53</strong></li></ul></article>
      </section>
    </section>
  );
}

function SettingsView({ autoReply, setAutoReply, notify }: { autoReply: boolean; setAutoReply: (value: boolean) => void; notify: (message: string) => void }) {
  const [handoff, setHandoff] = useState(true);
  const [leadsEnabled, setLeadsEnabled] = useState(true);
  return (
    <section>
      <div className="page-heading compact"><div><p className="eyebrow">Workspace preferences</p><h1>Settings</h1><p>Control the assistant, handoff rules and customer experience.</p></div><button className="primary-button" onClick={() => notify("Settings saved")}>Save changes</button></div>
      <div className="settings-layout">
        <aside className="settings-nav panel"><button className="active"><Bot size={17} /> Assistant</button><button><MessageCircle size={17} /> Chat widget</button><button><Users size={17} /> Team</button><button><Bell size={17} /> Notifications</button><button><Settings size={17} /> Workspace</button></aside>
        <div className="settings-content panel">
          <header><h2>Assistant behaviour</h2><p>Choose how Solvyn responds and when your team should step in.</p></header>
          <div className="form-group"><label>Assistant name</label><input defaultValue="Acme Support" /><small>This name appears at the top of your chat widget.</small></div>
          <div className="form-group"><label>Welcome message</label><textarea defaultValue="Hi! How can we help today? Ask a question and I’ll find the answer for you." /></div>
          <div className="setting-row"><div><strong>Automatic AI replies</strong><p>Let the assistant reply when it finds a confident answer.</p></div><button className={`toggle ${autoReply ? "on" : ""}`} onClick={() => setAutoReply(!autoReply)} aria-label="Toggle automatic replies"><i /></button></div>
          <div className="setting-row"><div><strong>Human handoff</strong><p>Pause AI and alert the team for account changes or low-confidence answers.</p></div><button className={`toggle ${handoff ? "on" : ""}`} onClick={() => setHandoff(!handoff)} aria-label="Toggle human handoff"><i /></button></div>
          <div className="setting-row"><div><strong>Lead collection</strong><p>Ask visitors for an email when they show purchase intent.</p></div><button className={`toggle ${leadsEnabled ? "on" : ""}`} onClick={() => setLeadsEnabled(!leadsEnabled)} aria-label="Toggle lead collection"><i /></button></div>
          <div className="confidence-setting"><div><label>Minimum answer confidence</label><strong>75%</strong></div><input type="range" min="50" max="95" defaultValue="75" /><div><small>More answers</small><small>More precise</small></div></div>
        </div>
      </div>
    </section>
  );
}
