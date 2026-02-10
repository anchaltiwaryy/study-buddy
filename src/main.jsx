import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  BarChart3,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Flame,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Zap,
} from "lucide-react";
import "./styles.css";

const STORAGE_KEY = "study-buddy.protocols.v1";

const seedProtocols = [
  {
    id: "deep-work",
    name: "Deep Work Sprint",
    category: "Focus",
    target: 90,
    color: "#2563eb",
    history: {},
  },
  {
    id: "revision-loop",
    name: "Revision Loop",
    category: "Learning",
    target: 45,
    color: "#0f766e",
    history: {},
  },
  {
    id: "mobility-reset",
    name: "Mobility Reset",
    category: "Recovery",
    target: 20,
    color: "#b45309",
    history: {},
  },
  {
    id: "shutdown-review",
    name: "Shutdown Review",
    category: "Reflection",
    target: 15,
    color: "#7c3aed",
    history: {},
  },
];

function isoDate(offset = 0) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function shortDate(dateKey) {
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    day: "numeric",
  }).format(new Date(`${dateKey}T12:00:00`));
}

function loadProtocols() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(stored) && stored.length ? stored : seedProtocols;
  } catch {
    return seedProtocols;
  }
}

function completionFor(protocols, dateKey) {
  if (!protocols.length) return 0;
  const completed = protocols.filter((protocol) => protocol.history[dateKey]).length;
  return Math.round((completed / protocols.length) * 100);
}

function categoryList(protocols) {
  return ["All", ...Array.from(new Set(protocols.map((protocol) => protocol.category)))];
}

function App() {
  const [protocols, setProtocols] = useState(loadProtocols);
  const [draft, setDraft] = useState({ name: "", category: "Focus", target: 30 });
  const [selectedDate, setSelectedDate] = useState(isoDate());
  const [activeCategory, setActiveCategory] = useState("All");
  const [toast, setToast] = useState("");
  const today = isoDate();
  const weekKeys = useMemo(() => Array.from({ length: 7 }, (_, index) => isoDate(index - 6)), []);
  const selectedIndex = weekKeys.indexOf(selectedDate);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(protocols));
  }, [protocols]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const stats = useMemo(() => {
    const todayDone = protocols.filter((protocol) => protocol.history[today]).length;
    const weeklyAverage = Math.round(
      weekKeys.reduce((sum, dateKey) => sum + completionFor(protocols, dateKey), 0) / weekKeys.length
    );
    const totalMinutes = protocols
      .filter((protocol) => protocol.history[today])
      .reduce((sum, protocol) => sum + Number(protocol.target || 0), 0);
    let streak = 0;
    for (const dateKey of weekKeys.slice().reverse()) {
      if (completionFor(protocols, dateKey) !== 100) break;
      streak += 1;
    }

    return { todayDone, weeklyAverage, totalMinutes, streak };
  }, [protocols, today, weekKeys]);

  const selectedCompletion = completionFor(protocols, selectedDate);
  const categories = categoryList(protocols);
  const filteredProtocols = protocols.filter(
    (protocol) => activeCategory === "All" || protocol.category === activeCategory
  );

  function toggleProtocol(id) {
    setProtocols((current) =>
      current.map((protocol) =>
        protocol.id === id
          ? {
              ...protocol,
              history: {
                ...protocol.history,
                [selectedDate]: !protocol.history[selectedDate],
              },
            }
          : protocol
      )
    );
    setToast(selectedDate === today ? "Today updated" : `${shortDate(selectedDate)} updated`);
  }

  function addProtocol(event) {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) return;

    const palette = ["#2563eb", "#0f766e", "#b45309", "#be123c", "#4f46e5", "#047857"];
    setProtocols((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        name,
        category: draft.category.trim() || "Custom",
        target: Math.max(5, Number(draft.target) || 30),
        color: palette[current.length % palette.length],
        history: {},
      },
    ]);
    setDraft({ name: "", category: "Focus", target: 30 });
    setActiveCategory("All");
    setToast("Protocol added");
  }

  function deleteProtocol(id) {
    setProtocols((current) => current.filter((protocol) => protocol.id !== id));
    setToast("Protocol removed");
  }

  function resetToday() {
    setProtocols((current) =>
      current.map((protocol) => {
        const history = { ...protocol.history };
        delete history[selectedDate];
        return { ...protocol, history };
      })
    );
    setToast(selectedDate === today ? "Today reset" : `${shortDate(selectedDate)} reset`);
  }

  function exportData() {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), protocols }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "study-buddy-progress.json";
    link.click();
    URL.revokeObjectURL(url);
    setToast("Progress exported");
  }

  function moveDate(direction) {
    const nextIndex = Math.min(Math.max(selectedIndex + direction, 0), weekKeys.length - 1);
    setSelectedDate(weekKeys[nextIndex]);
  }

  return (
    <main className="app-shell">
      <section className="hero-band" aria-label="Dashboard overview">
        <div className="hero-copy">
          <span className="status-chip">
            <Sparkles size={15} />
            Local-first routine engine
          </span>
          <h1>Study-Buddy</h1>
          <p>
            A calm performance dashboard for protocols, deep work blocks, and daily execution quality.
          </p>
        </div>
        <div className="hero-control">
          <div className="focus-ring" style={{ "--value": `${selectedCompletion * 3.6}deg` }}>
            <div>
              <strong>{selectedCompletion}%</strong>
              <span>{selectedDate === today ? "Today" : shortDate(selectedDate)}</span>
            </div>
          </div>
          <div className="hero-actions">
            <button className="icon-button" onClick={exportData} aria-label="Export progress" title="Export progress">
              <Download size={18} />
            </button>
            <button className="icon-button" onClick={resetToday} aria-label="Reset selected day" title="Reset selected day">
              <RotateCcw size={18} />
            </button>
          </div>
        </div>
      </section>

      <section className="metrics-grid" aria-label="Performance metrics">
        <Metric icon={Target} label="Today" value={`${stats.todayDone}/${protocols.length}`} tone="blue" detail="protocols complete" />
        <Metric icon={TrendingUp} label="7-day avg" value={`${stats.weeklyAverage}%`} tone="green" detail="completion quality" />
        <Metric icon={Activity} label="Minutes" value={stats.totalMinutes} tone="amber" detail="banked today" />
        <Metric icon={Flame} label="Streak" value={`${stats.streak}d`} tone="rose" detail="perfect days" />
      </section>

      <section className="week-strip" aria-label="Week selector">
        <button className="step-button" onClick={() => moveDate(-1)} disabled={selectedIndex <= 0} aria-label="Previous day">
          <ChevronLeft size={18} />
        </button>
        <div className="day-grid">
          {weekKeys.map((dateKey) => {
            const value = completionFor(protocols, dateKey);
            return (
              <button
                key={dateKey}
                className={`day-tile ${dateKey === selectedDate ? "is-selected" : ""} ${dateKey === today ? "is-today" : ""}`}
                onClick={() => setSelectedDate(dateKey)}
                aria-label={`View ${shortDate(dateKey)}`}
              >
                <span>{shortDate(dateKey).split(" ")[0]}</span>
                <strong>{shortDate(dateKey).split(" ")[1]}</strong>
                <i style={{ width: `${Math.max(value, 8)}%` }} />
              </button>
            );
          })}
        </div>
        <button className="step-button" onClick={() => moveDate(1)} disabled={selectedIndex >= weekKeys.length - 1} aria-label="Next day">
          <ChevronRight size={18} />
        </button>
      </section>

      <section className="dashboard-grid">
        <div className="panel protocol-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Protocol command center</p>
              <h2>{shortDate(selectedDate)}</h2>
            </div>
            <span className="completion-pill">{selectedCompletion}%</span>
          </div>

          <div className="category-tabs" aria-label="Protocol filters">
            {categories.map((category) => (
              <button
                key={category}
                className={activeCategory === category ? "is-active" : ""}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="protocol-list">
            {filteredProtocols.map((protocol) => {
              const isComplete = Boolean(protocol.history[selectedDate]);
              const weeklyHits = weekKeys.filter((dateKey) => protocol.history[dateKey]).length;
              return (
              <article className={`protocol-card ${isComplete ? "is-complete" : ""}`} key={protocol.id} style={{ "--accent": protocol.color }}>
                <button
                  className={`check-button ${isComplete ? "is-complete" : ""}`}
                  onClick={() => toggleProtocol(protocol.id)}
                  aria-label={`Toggle ${protocol.name}`}
                  title={isComplete ? "Completed" : "Mark complete"}
                >
                  <Check size={18} />
                </button>
                <div className="protocol-main">
                  <div className="protocol-title-row">
                    <h3>{protocol.name}</h3>
                    <span>{protocol.category}</span>
                  </div>
                  <p className="protocol-meta">
                    <Zap size={14} />
                    {weeklyHits}/7 weekly hits
                  </p>
                  <div className="progress-track" aria-label={`${protocol.name} weekly completion`}>
                    {weekKeys.map((dateKey) => (
                      <button
                        key={dateKey}
                        className={protocol.history[dateKey] ? "block is-active" : "block"}
                        onClick={() => setSelectedDate(dateKey)}
                        title={shortDate(dateKey)}
                      />
                    ))}
                  </div>
                </div>
                <div className="protocol-side">
                  <strong>{protocol.target}</strong>
                  <small>min</small>
                </div>
                <button
                  className="ghost-button"
                  onClick={() => deleteProtocol(protocol.id)}
                  aria-label={`Delete ${protocol.name}`}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </article>
            )})}
          </div>
        </div>

        <aside className="panel insight-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Execution analytics</p>
              <h2>Last 7 days</h2>
            </div>
            <BarChart3 size={22} />
          </div>

          <div className="week-chart">
            {weekKeys.map((dateKey) => {
              const value = completionFor(protocols, dateKey);
              return (
                <div className="chart-day" key={dateKey}>
                  <div className="bar-shell">
                    <span className="bar-fill" style={{ height: `${Math.max(value, 6)}%` }} />
                  </div>
                  <strong>{value}%</strong>
                  <span>{shortDate(dateKey).split(" ")[0]}</span>
                </div>
              );
            })}
          </div>

          <div className="insight-note">
            <Eye size={16} />
            <p>
              {selectedCompletion >= 75
                ? "Strong execution day. Preserve the stack and avoid adding friction."
                : selectedCompletion >= 40
                  ? "Momentum is building. Finish one more protocol to lift the day."
                  : "Start with the shortest protocol to create immediate movement."}
            </p>
          </div>

          <form className="add-form" onSubmit={addProtocol}>
            <div className="form-title">
              <CalendarDays size={18} />
              <strong>New protocol</strong>
            </div>
            <label>
              <span>Protocol</span>
              <input
                value={draft.name}
                onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                placeholder="Reading sprint"
              />
            </label>
            <div className="form-row">
              <label>
                <span>Category</span>
                <select
                  value={draft.category}
                  onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))}
                >
                  <option>Focus</option>
                  <option>Learning</option>
                  <option>Recovery</option>
                  <option>Reflection</option>
                  <option>Custom</option>
                </select>
              </label>
              <label>
                <span>Target</span>
                <input
                  type="number"
                  min="5"
                  step="5"
                  value={draft.target}
                  onChange={(event) => setDraft((current) => ({ ...current, target: event.target.value }))}
                />
              </label>
            </div>
            <button className="primary-button" type="submit">
              <Plus size={18} />
              <span>Add protocol</span>
            </button>
          </form>
        </aside>
      </section>

      <div className={`toast ${toast ? "is-visible" : ""}`} role="status">
        <Check size={16} />
        {toast}
      </div>
    </main>
  );
}

function Metric({ icon: Icon, label, value, tone, detail }) {
  return (
    <article className={`metric-card ${tone}`}>
      <div className="metric-icon">
        <Icon size={20} />
      </div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

createRoot(document.getElementById("root")).render(<App />);
