import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  BarChart3,
  BookOpen,
  BrainCircuit,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  Flame,
  Layers,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import "./styles.css";

const STORAGE_KEYS = {
  PROTOCOLS: "study-buddy.protocols.v2",
  TASKS: "study-buddy.tasks.v2",
  FLASHCARDS: "study-buddy.flashcards.v2",
  NOTES: "study-buddy.notes.v2",
  THEME: "study-buddy.theme.v2",
};

const seedProtocols = [
  { id: "deep-work", name: "Deep Work Sprint", category: "Focus", target: 90, color: "#2563eb", history: {} },
  { id: "revision-loop", name: "Spaced Revision", category: "Learning", target: 45, color: "#0f766e", history: {} },
  { id: "active-recall", name: "Active Recall Quiz", category: "Learning", target: 30, color: "#7c3aed", history: {} },
  { id: "mobility-reset", name: "Posture & Eye Rest", category: "Recovery", target: 15, color: "#b45309", history: {} },
];

const seedTasks = [
  { id: "t1", title: "Review Chapter 4 Algorithms", priority: "High", category: "Computer Science", completed: false },
  { id: "t2", title: "Solve 5 LeetCode Medium problems", priority: "High", category: "Coding", completed: true },
  { id: "t3", title: "Draft summary notes for System Design", priority: "Medium", category: "Architecture", completed: false },
  { id: "t4", title: "Organize digital research workspace", priority: "Low", category: "Admin", completed: false },
];

const seedCards = [
  { id: "c1", question: "What is Time Complexity of QuickSort average vs worst case?", answer: "Average: O(n log n), Worst Case: O(n²) when pivot selection is poor.", status: "new" },
  { id: "c2", question: "What is the CAP Theorem in Distributed Systems?", answer: "A distributed system can deliver at most 2 out of 3 guarantees: Consistency, Availability, and Partition Tolerance.", status: "new" },
  { id: "c3", question: "Explain React's useMemo vs useCallback.", answer: "useMemo caches the result of a calculation. useCallback caches the function definition itself between renders.", status: "new" },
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

function playChimeSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + index * 0.12);
      gain.gain.setValueAtTime(0.12, now + index * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.12 + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + index * 0.12);
      osc.stop(now + index * 0.12 + 0.5);
    });
  } catch (err) {
    console.error("Audio error", err);
  }
}

function loadLocal(key, fallback) {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    return stored ?? fallback;
  } catch {
    return fallback;
  }
}

function completionFor(protocols, dateKey) {
  if (!protocols.length) return 0;
  const completed = protocols.filter((p) => p.history[dateKey]).length;
  return Math.round((completed / protocols.length) * 100);
}

function App() {
  const [protocols, setProtocols] = useState(() => loadLocal(STORAGE_KEYS.PROTOCOLS, seedProtocols));
  const [tasks, setTasks] = useState(() => loadLocal(STORAGE_KEYS.TASKS, seedTasks));
  const [flashcards, setFlashcards] = useState(() => loadLocal(STORAGE_KEYS.FLASHCARDS, seedCards));
  const [notes, setNotes] = useState(() => loadLocal(STORAGE_KEYS.NOTES, "# Study Buddy Notes\n\n- Key concept 1...\n- Reminders..."));
  const [theme, setTheme] = useState(() => loadLocal(STORAGE_KEYS.THEME, "dark"));

  const [activeTab, setActiveTab] = useState("protocols");
  const [selectedDate, setSelectedDate] = useState(isoDate());
  const [activeCategory, setActiveCategory] = useState("All");
  const [toast, setToast] = useState("");

  // Timer State
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerTotal, setTimerTotal] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [timerMode, setTimerMode] = useState("Pomodoro (25m)");

  // Ambient Sound Generator
  const [ambientActive, setAmbientActive] = useState(false);
  const audioCtxRef = useRef(null);
  const noiseNodeRef = useRef(null);

  // Flashcards state
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Form states
  const [draftProtocol, setDraftProtocol] = useState({ name: "", category: "Focus", target: 30 });
  const [draftTask, setDraftTask] = useState({ title: "", priority: "Medium", category: "General" });
  const [draftCard, setDraftCard] = useState({ question: "", answer: "" });

  const today = isoDate();
  const weekKeys = useMemo(() => Array.from({ length: 7 }, (_, idx) => isoDate(idx - 6)), []);
  const selectedIndex = weekKeys.indexOf(selectedDate);

  // Sync state to LocalStorage
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.PROTOCOLS, JSON.stringify(protocols)); }, [protocols]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(flashcards)); }, [flashcards]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes)); }, [notes]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(theme));
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Toast timer
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  // Focus Timer Countdown
  useEffect(() => {
    let interval = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerActive && timerSeconds === 0) {
      setTimerActive(false);
      playChimeSound();
      setToast(`🎉 Timer finished: ${timerMode}`);
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds, timerMode]);

  // Ambient Sound Generator (Web Audio API)
  const toggleAmbientSound = () => {
    if (ambientActive) {
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
      setAmbientActive(false);
      setToast("Ambient audio muted");
    } else {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 3.5;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0.04, ctx.currentTime);

        whiteNoise.connect(gainNode);
        gainNode.connect(ctx.destination);
        whiteNoise.start();

        audioCtxRef.current = ctx;
        noiseNodeRef.current = whiteNoise;
        setAmbientActive(true);
        setToast("Focus rain noise playing");
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Performance Stats
  const stats = useMemo(() => {
    const todayDone = protocols.filter((p) => p.history[today]).length;
    const weeklyAverage = Math.round(
      weekKeys.reduce((sum, dKey) => sum + completionFor(protocols, dKey), 0) / weekKeys.length
    );
    const totalMinutes = protocols
      .filter((p) => p.history[today])
      .reduce((sum, p) => sum + Number(p.target || 0), 0);
    let streak = 0;
    for (const dKey of weekKeys.slice().reverse()) {
      if (completionFor(protocols, dKey) !== 100) break;
      streak += 1;
    }
    const completedTasksCount = tasks.filter((t) => t.completed).length;

    return { todayDone, weeklyAverage, totalMinutes, streak, completedTasksCount };
  }, [protocols, tasks, today, weekKeys]);

  const selectedCompletion = completionFor(protocols, selectedDate);
  const categories = ["All", ...Array.from(new Set(protocols.map((p) => p.category)))];
  const filteredProtocols = protocols.filter(
    (p) => activeCategory === "All" || p.category === activeCategory
  );

  // Actions
  const toggleProtocol = (id) => {
    setProtocols((curr) =>
      curr.map((p) =>
        p.id === id
          ? { ...p, history: { ...p.history, [selectedDate]: !p.history[selectedDate] } }
          : p
      )
    );
    setToast(`${selectedDate === today ? "Today" : shortDate(selectedDate)} updated`);
  };

  const addProtocol = (e) => {
    e.preventDefault();
    const name = draftProtocol.name.trim();
    if (!name) return;
    const colors = ["#2563eb", "#0f766e", "#b45309", "#7c3aed", "#be123c", "#047857"];
    setProtocols((curr) => [
      ...curr,
      {
        id: crypto.randomUUID(),
        name,
        category: draftProtocol.category || "Focus",
        target: Math.max(5, Number(draftProtocol.target) || 30),
        color: colors[curr.length % colors.length],
        history: {},
      },
    ]);
    setDraftProtocol({ name: "", category: "Focus", target: 30 });
    setToast("Protocol created");
  };

  const deleteProtocol = (id) => {
    setProtocols((curr) => curr.filter((p) => p.id !== id));
    setToast("Protocol removed");
  };

  const toggleTask = (id) => {
    setTasks((curr) =>
      curr.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!draftTask.title.trim()) return;
    setTasks((curr) => [
      ...curr,
      {
        id: crypto.randomUUID(),
        title: draftTask.title.trim(),
        priority: draftTask.priority,
        category: draftTask.category || "General",
        completed: false,
      },
    ]);
    setDraftTask({ title: "", priority: "Medium", category: "General" });
    setToast("Task added");
  };

  const deleteTask = (id) => {
    setTasks((curr) => curr.filter((t) => t.id !== id));
    setToast("Task deleted");
  };

  const addFlashcard = (e) => {
    e.preventDefault();
    if (!draftCard.question.trim() || !draftCard.answer.trim()) return;
    setFlashcards((curr) => [
      ...curr,
      {
        id: crypto.randomUUID(),
        question: draftCard.question.trim(),
        answer: draftCard.answer.trim(),
        status: "new",
      },
    ]);
    setDraftCard({ question: "", answer: "" });
    setToast("Flashcard added");
  };

  const setCardStatus = (status) => {
    if (!flashcards.length) return;
    setFlashcards((curr) =>
      curr.map((c, i) => (i === cardIndex ? { ...c, status } : c))
    );
    setIsFlipped(false);
    if (cardIndex < flashcards.length - 1) {
      setCardIndex((prev) => prev + 1);
    }
  };

  const startTimer = (minutes, label) => {
    const totalSec = minutes * 60;
    setTimerTotal(totalSec);
    setTimerSeconds(totalSec);
    setTimerMode(label);
    setTimerActive(true);
    setToast(`Started ${label}`);
  };

  const exportData = () => {
    const data = { exportedAt: new Date().toISOString(), protocols, tasks, flashcards, notes };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `study-buddy-data-${isoDate()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setToast("All data exported");
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <main className="app-shell">
      {/* Top Navbar Header */}
      <header className="top-nav">
        <div className="brand-box">
          <div className="brand-logo">
            <BrainCircuit size={24} />
          </div>
          <div>
            <h1 className="brand-name">Study-Buddy</h1>
            <p className="brand-tag">Focus & Execution Workspace</p>
          </div>
        </div>

        <div className="nav-actions">
          <button className="pill-button" onClick={toggleAmbientSound} title="Toggle Ambient Focus Rain">
            {ambientActive ? <Volume2 size={16} className="pulse-icon" /> : <VolumeX size={16} />}
            <span>{ambientActive ? "Rain On" : "Ambient"}</span>
          </button>
          <button
            className="pill-button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            title="Toggle theme"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
          <button className="icon-button" onClick={exportData} title="Export JSON Data">
            <Download size={18} />
          </button>
        </div>
      </header>

      {/* Hero Performance Overview */}
      <section className="hero-band">
        <div className="hero-copy">
          <span className="status-chip">
            <Sparkles size={14} />
            Study Engine Active • {shortDate(today)}
          </span>
          <h2>Build daily focus discipline.</h2>
          <p>
            Track study protocols, run deep focus sprints, practice active recall, and organize study tasks in one place.
          </p>
        </div>

        <div className="hero-control">
          <div className="focus-ring" style={{ "--value": `${selectedCompletion * 3.6}deg` }}>
            <div>
              <strong>{selectedCompletion}%</strong>
              <span>{selectedDate === today ? "Today" : shortDate(selectedDate)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="metrics-grid">
        <Metric icon={Target} label="Today" value={`${stats.todayDone}/${protocols.length}`} tone="blue" detail="protocols hit" />
        <Metric icon={TrendingUp} label="7-Day Avg" value={`${stats.weeklyAverage}%`} tone="green" detail="execution rate" />
        <Metric icon={Activity} label="Study Time" value={`${stats.totalMinutes}m`} tone="amber" detail="logged today" />
        <Metric icon={CheckSquare} label="Tasks Done" value={`${stats.completedTasksCount}/${tasks.length}`} tone="purple" detail="checklist item" />
      </section>

      {/* Tab Navigation */}
      <nav className="tab-bar">
        <button className={`tab-item ${activeTab === "protocols" ? "is-active" : ""}`} onClick={() => setActiveTab("protocols")}>
          <Target size={18} />
          <span>Protocols</span>
        </button>
        <button className={`tab-item ${activeTab === "timer" ? "is-active" : ""}`} onClick={() => setActiveTab("timer")}>
          <Clock size={18} />
          <span>Focus Timer</span>
        </button>
        <button className={`tab-item ${activeTab === "tasks" ? "is-active" : ""}`} onClick={() => setActiveTab("tasks")}>
          <CheckSquare size={18} />
          <span>Tasks ({tasks.filter(t => !t.completed).length})</span>
        </button>
        <button className={`tab-item ${activeTab === "flashcards" ? "is-active" : ""}`} onClick={() => setActiveTab("flashcards")}>
          <Layers size={18} />
          <span>Flashcards ({flashcards.length})</span>
        </button>
        <button className={`tab-item ${activeTab === "notes" ? "is-active" : ""}`} onClick={() => setActiveTab("notes")}>
          <BookOpen size={18} />
          <span>Notes Scratchpad</span>
        </button>
      </nav>

      {/* TAB 1: PROTOCOLS COMMAND CENTER */}
      {activeTab === "protocols" && (
        <section className="tab-pane">
          {/* Week Selector Strip */}
          <div className="week-strip">
            <button className="step-button" onClick={() => setSelectedDate(weekKeys[Math.max(0, selectedIndex - 1)])} disabled={selectedIndex <= 0}>
              <ChevronLeft size={18} />
            </button>
            <div className="day-grid">
              {weekKeys.map((dKey) => {
                const val = completionFor(protocols, dKey);
                return (
                  <button
                    key={dKey}
                    className={`day-tile ${dKey === selectedDate ? "is-selected" : ""} ${dKey === today ? "is-today" : ""}`}
                    onClick={() => setSelectedDate(dKey)}
                  >
                    <span>{shortDate(dKey).split(" ")[0]}</span>
                    <strong>{shortDate(dKey).split(" ")[1]}</strong>
                    <i style={{ width: `${Math.max(val, 8)}%` }} />
                  </button>
                );
              })}
            </div>
            <button className="step-button" onClick={() => setSelectedDate(weekKeys[Math.min(weekKeys.length - 1, selectedIndex + 1)])} disabled={selectedIndex >= weekKeys.length - 1}>
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="dashboard-grid">
            <div className="panel protocol-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">Routine Command Center</p>
                  <h3>{shortDate(selectedDate)}</h3>
                </div>
                <span className="completion-pill">{selectedCompletion}%</span>
              </div>

              <div className="category-tabs">
                {categories.map((cat) => (
                  <button key={cat} className={activeCategory === cat ? "is-active" : ""} onClick={() => setActiveCategory(cat)}>
                    {cat}
                  </button>
                ))}
              </div>

              <div className="protocol-list">
                {filteredProtocols.map((protocol) => {
                  const isComplete = Boolean(protocol.history[selectedDate]);
                  const weeklyHits = weekKeys.filter((dKey) => protocol.history[dKey]).length;
                  return (
                    <article key={protocol.id} className={`protocol-card ${isComplete ? "is-complete" : ""}`} style={{ "--accent": protocol.color }}>
                      <button className={`check-button ${isComplete ? "is-complete" : ""}`} onClick={() => toggleProtocol(protocol.id)}>
                        <Check size={18} />
                      </button>
                      <div className="protocol-main">
                        <div className="protocol-title-row">
                          <h4>{protocol.name}</h4>
                          <span className="badge">{protocol.category}</span>
                        </div>
                        <p className="protocol-meta">
                          <Zap size={14} /> {weeklyHits}/7 days completed
                        </p>
                        <div className="progress-track">
                          {weekKeys.map((dKey) => (
                            <button
                              key={dKey}
                              className={protocol.history[dKey] ? "block is-active" : "block"}
                              onClick={() => setSelectedDate(dKey)}
                              title={shortDate(dKey)}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="protocol-side">
                        <strong>{protocol.target}</strong>
                        <small>min</small>
                      </div>
                      <button className="ghost-button" onClick={() => deleteProtocol(protocol.id)}>
                        <Trash2 size={16} />
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>

            <aside className="panel insight-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">Weekly Analytics</p>
                  <h3>7-Day Completion</h3>
                </div>
                <BarChart3 size={20} />
              </div>

              <div className="week-chart">
                {weekKeys.map((dKey) => {
                  const val = completionFor(protocols, dKey);
                  return (
                    <div className="chart-day" key={dKey}>
                      <div className="bar-shell">
                        <span className="bar-fill" style={{ height: `${Math.max(val, 6)}%` }} />
                      </div>
                      <strong>{val}%</strong>
                      <span>{shortDate(dKey).split(" ")[0]}</span>
                    </div>
                  );
                })}
              </div>

              <form className="add-form" onSubmit={addProtocol}>
                <div className="form-title">
                  <Plus size={18} />
                  <strong>Add New Protocol</strong>
                </div>
                <label>
                  <span>Protocol Name</span>
                  <input
                    value={draftProtocol.name}
                    onChange={(e) => setDraftProtocol({ ...draftProtocol, name: e.target.value })}
                    placeholder="e.g. Active Recall Session"
                  />
                </label>
                <div className="form-row">
                  <label>
                    <span>Category</span>
                    <select
                      value={draftProtocol.category}
                      onChange={(e) => setDraftProtocol({ ...draftProtocol, category: e.target.value })}
                    >
                      <option>Focus</option>
                      <option>Learning</option>
                      <option>Recovery</option>
                      <option>Reflection</option>
                    </select>
                  </label>
                  <label>
                    <span>Target (min)</span>
                    <input
                      type="number"
                      min="5"
                      step="5"
                      value={draftProtocol.target}
                      onChange={(e) => setDraftProtocol({ ...draftProtocol, target: e.target.value })}
                    />
                  </label>
                </div>
                <button className="primary-button" type="submit">
                  <span>Add Protocol</span>
                </button>
              </form>
            </aside>
          </div>
        </section>
      )}

      {/* TAB 2: FOCUS TIMER */}
      {activeTab === "timer" && (
        <section className="tab-pane timer-container">
          <div className="panel timer-box">
            <div className="timer-header">
              <span className="eyebrow">{timerMode}</span>
              <h3>Interactive Focus Timer</h3>
            </div>

            <div className="big-timer-display">
              <svg className="timer-ring-svg" viewBox="0 0 200 200">
                <circle className="timer-bg" cx="100" cy="100" r="88" />
                <circle
                  className="timer-progress"
                  cx="100"
                  cy="100"
                  r="88"
                  style={{
                    strokeDasharray: 552,
                    strokeDashoffset: 552 - (552 * (timerTotal - timerSeconds)) / timerTotal,
                  }}
                />
              </svg>
              <div className="timer-time-text">
                <h2>{formatTimer(timerSeconds)}</h2>
                <p>{timerActive ? "Focusing..." : "Paused"}</p>
              </div>
            </div>

            <div className="timer-controls">
              <button className="primary-button timer-btn" onClick={() => setTimerActive(!timerActive)}>
                {timerActive ? <Pause size={20} /> : <Play size={20} />}
                <span>{timerActive ? "Pause" : "Start"}</span>
              </button>
              <button
                className="ghost-button timer-btn"
                onClick={() => {
                  setTimerActive(false);
                  setTimerSeconds(timerTotal);
                }}
              >
                <RotateCcw size={18} />
                <span>Reset</span>
              </button>
            </div>

            <div className="timer-presets">
              <p className="eyebrow">Timer Presets</p>
              <div className="preset-buttons">
                <button onClick={() => startTimer(25, "Pomodoro (25m)")}>25m Focus</button>
                <button onClick={() => startTimer(50, "Deep Work (50m)")}>50m Deep Work</button>
                <button onClick={() => startTimer(5, "Short Break (5m)")}>5m Short Break</button>
                <button onClick={() => startTimer(15, "Long Break (15m)")}>15m Long Break</button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: TASKS CHECKLIST */}
      {activeTab === "tasks" && (
        <section className="tab-pane">
          <div className="dashboard-grid">
            <div className="panel protocol-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">Study Tasks & Action Items</p>
                  <h3>To-Do Checklist</h3>
                </div>
                <span className="completion-pill">{tasks.filter((t) => t.completed).length} / {tasks.length} Done</span>
              </div>

              <div className="protocol-list">
                {tasks.map((task) => (
                  <article key={task.id} className={`protocol-card ${task.completed ? "is-complete" : ""}`}>
                    <button className={`check-button ${task.completed ? "is-complete" : ""}`} onClick={() => toggleTask(task.id)}>
                      <Check size={18} />
                    </button>
                    <div className="protocol-main">
                      <div className="protocol-title-row">
                        <h4 className={task.completed ? "line-through" : ""}>{task.title}</h4>
                        <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="protocol-meta">{task.category}</p>
                    </div>
                    <button className="ghost-button" onClick={() => deleteTask(task.id)}>
                      <Trash2 size={16} />
                    </button>
                  </article>
                ))}
              </div>
            </div>

            <aside className="panel insight-panel">
              <form className="add-form" onSubmit={addTask}>
                <div className="form-title">
                  <Plus size={18} />
                  <strong>Add Study Task</strong>
                </div>
                <label>
                  <span>Task Title</span>
                  <input
                    value={draftTask.title}
                    onChange={(e) => setDraftTask({ ...draftTask, title: e.target.value })}
                    placeholder="e.g. Finish Calculus Homework"
                  />
                </label>
                <div className="form-row">
                  <label>
                    <span>Priority</span>
                    <select
                      value={draftTask.priority}
                      onChange={(e) => setDraftTask({ ...draftTask, priority: e.target.value })}
                    >
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </label>
                  <label>
                    <span>Category</span>
                    <input
                      value={draftTask.category}
                      onChange={(e) => setDraftTask({ ...draftTask, category: e.target.value })}
                      placeholder="e.g. Math"
                    />
                  </label>
                </div>
                <button className="primary-button" type="submit">
                  <span>Add Task</span>
                </button>
              </form>
            </aside>
          </div>
        </section>
      )}

      {/* TAB 4: FLASHCARDS */}
      {activeTab === "flashcards" && (
        <section className="tab-pane">
          <div className="dashboard-grid">
            <div className="panel flashcard-stage">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">Active Recall Deck</p>
                  <h3>Card {flashcards.length ? cardIndex + 1 : 0} of {flashcards.length}</h3>
                </div>
                <span className="completion-pill">
                  {flashcards.filter((c) => c.status === "mastered").length} Mastered
                </span>
              </div>

              {flashcards.length > 0 ? (
                <div className="flashcard-wrapper">
                  <div
                    className={`flashcard-3d ${isFlipped ? "is-flipped" : ""}`}
                    onClick={() => setIsFlipped(!isFlipped)}
                  >
                    <div className="card-face card-front">
                      <span className="card-label">Question (Click to flip)</span>
                      <p>{flashcards[cardIndex]?.question}</p>
                    </div>
                    <div className="card-face card-back">
                      <span className="card-label">Answer</span>
                      <p>{flashcards[cardIndex]?.answer}</p>
                    </div>
                  </div>

                  <div className="card-actions">
                    <button className="ghost-button" onClick={() => setCardStatus("needs-review")}>
                      Needs Review
                    </button>
                    <button className="primary-button" onClick={() => setCardStatus("mastered")}>
                      Mastered Card
                    </button>
                    <div className="card-nav">
                      <button
                        className="step-button"
                        onClick={() => { setCardIndex((prev) => Math.max(0, prev - 1)); setIsFlipped(false); }}
                        disabled={cardIndex === 0}
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        className="step-button"
                        onClick={() => { setCardIndex((prev) => Math.min(flashcards.length - 1, prev + 1)); setIsFlipped(false); }}
                        disabled={cardIndex >= flashcards.length - 1}
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="empty-state">No flashcards in deck yet. Add one below!</div>
              )}
            </div>

            <aside className="panel insight-panel">
              <form className="add-form" onSubmit={addFlashcard}>
                <div className="form-title">
                  <Plus size={18} />
                  <strong>Add Flashcard</strong>
                </div>
                <label>
                  <span>Question / Prompt</span>
                  <input
                    value={draftCard.question}
                    onChange={(e) => setDraftCard({ ...draftCard, question: e.target.value })}
                    placeholder="e.g. What is Polymorphism?"
                  />
                </label>
                <label>
                  <span>Answer</span>
                  <textarea
                    rows={3}
                    value={draftCard.answer}
                    onChange={(e) => setDraftCard({ ...draftCard, answer: e.target.value })}
                    placeholder="e.g. Ability of an object to take on many forms..."
                  />
                </label>
                <button className="primary-button" type="submit">
                  <span>Add Card to Deck</span>
                </button>
              </form>
            </aside>
          </div>
        </section>
      )}

      {/* TAB 5: NOTES SCRATCHPAD */}
      {activeTab === "notes" && (
        <section className="tab-pane">
          <div className="panel notes-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Scratchpad</p>
                <h3>Study Notes & Brain Dump</h3>
              </div>
              <span className="badge">Auto-Saved</span>
            </div>

            <textarea
              className="notes-textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Type markdown notes, research links, formula references..."
            />
          </div>
        </section>
      )}

      {/* Toast Notification */}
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
