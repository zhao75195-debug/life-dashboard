import { useEffect, useMemo, useRef, useState } from "react";
import { TimerReset, Play, Pause, Square, Plus, Trash2, Clock3 } from "lucide-react";

const STORAGE_KEY = "life_dashboard_pomodoro_v1";
const DEFAULT_MINUTES = 25;

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getSavedPomodoroData() {
  return safeParse(localStorage.getItem(STORAGE_KEY), {
    selectedTag: "默认专注",
    duration: DEFAULT_MINUTES,
    tags: ["默认专注", "英语", "论文", "408", "项目"],
    sessions: [],
  });
}

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function getPast7Days() {
  const arr = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    arr.push(d.toISOString().slice(0, 10));
  }
  return arr;
}

export default function Pomodoro() {
  const saved = useMemo(() => getSavedPomodoroData(), []);
  const [data, setData] = useState(saved);
  const [newTag, setNewTag] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [remaining, setRemaining] = useState(saved.duration * 60);
  const timerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (!isRunning) return;

    timerRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsRunning(false);

          setData((old) => ({
            ...old,
            sessions: [
              {
                id: crypto.randomUUID(),
                tag: old.selectedTag,
                minutes: old.duration,
                date: getToday(),
                createdAt: new Date().toISOString(),
              },
              ...old.sessions,
            ],
          }));

          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isRunning]);

  function startTimer() {
    if (remaining <= 0) {
      setRemaining(data.duration * 60);
    }
    setIsRunning(true);
  }

  function pauseTimer() {
    setIsRunning(false);
  }

  function resetTimer() {
    setIsRunning(false);
    setRemaining(data.duration * 60);
  }

  function updateDuration(value) {
    const next = Math.max(1, Number(value) || DEFAULT_MINUTES);
    setData((prev) => ({ ...prev, duration: next }));
    setRemaining(next * 60);
    setIsRunning(false);
  }

  function addTag() {
    const tag = newTag.trim();
    if (!tag) return;
    if (data.tags.includes(tag)) {
      setNewTag("");
      return;
    }

    setData((prev) => ({
      ...prev,
      tags: [...prev.tags, tag],
      selectedTag: tag,
    }));
    setNewTag("");
  }

  function deleteTag(tag) {
    const nextTags = data.tags.filter((t) => t !== tag);
    const fallback = nextTags[0] || "默认专注";

    setData((prev) => ({
      ...prev,
      tags: nextTags.length ? nextTags : ["默认专注"],
      selectedTag: prev.selectedTag === tag ? fallback : prev.selectedTag,
    }));
  }

  function selectTag(tag) {
    setData((prev) => ({ ...prev, selectedTag: tag }));
  }

  function deleteSession(id) {
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== id),
    }));
  }

  const todaySessions = data.sessions.filter((s) => s.date === getToday());
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.minutes, 0);
  const weekSessions = data.sessions.filter((s) => getPast7Days().includes(s.date));
  const weekMinutes = weekSessions.reduce((sum, s) => sum + s.minutes, 0);

  return (
    <div style={styles.page}>
      <div style={styles.headerCard}>
        <div style={styles.headerTop}>
          <div style={styles.iconWrap}>
            <Clock3 size={18} />
          </div>
          <div>
            <div style={styles.title}>番茄钟 / 专注统计</div>
            <div style={styles.sub}>开始专注，系统会自动把这次记录进周复盘。</div>
          </div>
        </div>
      </div>

      <div style={styles.grid}>
        <div style={styles.timerCard}>
          <div style={styles.label}>当前专注事件</div>
          <select
            value={data.selectedTag}
            onChange={(e) => selectTag(e.target.value)}
            style={styles.select}
          >
            {data.tags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>

          <div style={{ ...styles.label, marginTop: 14 }}>单次时长（分钟）</div>
          <input
            type="number"
            min={1}
            value={data.duration}
            onChange={(e) => updateDuration(e.target.value)}
            style={styles.input}
          />

          <div style={styles.timerText}>{formatTime(remaining)}</div>

          <div style={styles.actionRow}>
            {!isRunning ? (
              <button onClick={startTimer} style={styles.primaryButton}>
                <Play size={16} />
                开始
              </button>
            ) : (
              <button onClick={pauseTimer} style={styles.primaryButton}>
                <Pause size={16} />
                暂停
              </button>
            )}

            <button onClick={resetTimer} style={styles.secondaryButton}>
              <TimerReset size={16} />
              重置
            </button>
          </div>

          <div style={styles.tip}>
            完成一次倒计时后，会自动记录为一条专注事件。
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>专注分类</div>

          <div style={styles.addRow}>
            <input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="新增专注事件，比如：高数 / 背单词"
              style={styles.input}
            />
            <button onClick={addTag} style={styles.iconPrimary}>
              <Plus size={16} />
            </button>
          </div>

          <div style={styles.tagList}>
            {data.tags.map((tag) => (
              <div
                key={tag}
                style={{
                  ...styles.tagItem,
                  ...(data.selectedTag === tag ? styles.tagItemActive : {}),
                }}
              >
                <button onClick={() => selectTag(tag)} style={styles.tagNameButton}>
                  {tag}
                </button>
                <button onClick={() => deleteTag(tag)} style={styles.iconButton}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.statsGrid}>
        <div style={styles.statBox}>
          <div style={styles.statLabel}>今日专注次数</div>
          <div style={styles.statValue}>{todaySessions.length}</div>
        </div>
        <div style={styles.statBox}>
          <div style={styles.statLabel}>今日专注时长</div>
          <div style={styles.statValue}>{todayMinutes} 分钟</div>
        </div>
        <div style={styles.statBox}>
          <div style={styles.statLabel}>本周专注次数</div>
          <div style={styles.statValue}>{weekSessions.length}</div>
        </div>
        <div style={styles.statBox}>
          <div style={styles.statLabel}>本周专注时长</div>
          <div style={styles.statValue}>{weekMinutes} 分钟</div>
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.cardTitle}>最近专注记录</div>
        <div style={styles.sessionList}>
          {data.sessions.length ? (
            data.sessions.slice(0, 12).map((session) => (
              <div key={session.id} style={styles.sessionItem}>
                <div>
                  <div style={styles.sessionTitle}>{session.tag}</div>
                  <div style={styles.sessionMeta}>
                    {session.date}｜{session.minutes} 分钟
                  </div>
                </div>
                <button onClick={() => deleteSession(session.id)} style={styles.iconButton}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          ) : (
            <div style={styles.emptyText}>还没有专注记录，先开始一次番茄钟吧。</div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
    minWidth: 0,
  },
  headerCard: {
    background: "rgba(255,255,255,0.9)",
    border: "1px solid #e5e7eb",
    borderRadius: 24,
    padding: 20,
    boxShadow: "0 10px 28px rgba(15,23,42,0.05)",
  },
  headerTop: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    background: "#eef2ff",
    color: "#4338ca",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  title: {
    fontSize: 24,
    fontWeight: 800,
    color: "#0f172a",
  },
  sub: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 0.9fr)",
    gap: 16,
  },
  timerCard: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    padding: 18,
    boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
  },
  card: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    padding: 18,
    boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 800,
    color: "#0f172a",
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 6,
  },
  select: {
    width: "100%",
    border: "1px solid #dbe2ea",
    borderRadius: 12,
    padding: "10px 12px",
    background: "white",
    fontSize: 14,
    outline: "none",
  },
  input: {
    width: "100%",
    border: "1px solid #dbe2ea",
    borderRadius: 12,
    padding: "10px 12px",
    background: "white",
    fontSize: 14,
    outline: "none",
  },
  timerText: {
    marginTop: 24,
    textAlign: "center",
    fontSize: 64,
    fontWeight: 800,
    color: "#0f172a",
    letterSpacing: 2,
  },
  actionRow: {
    marginTop: 20,
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
  },
  primaryButton: {
    flex: 1,
    minWidth: 120,
    border: "none",
    borderRadius: 14,
    background: "#0f172a",
    color: "white",
    padding: "12px 14px",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  secondaryButton: {
    flex: 1,
    minWidth: 120,
    border: "1px solid #cbd5e1",
    borderRadius: 14,
    background: "white",
    color: "#0f172a",
    padding: "12px 14px",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  tip: {
    marginTop: 14,
    fontSize: 13,
    color: "#64748b",
  },
  addRow: {
    display: "grid",
    gridTemplateColumns: "1fr 52px",
    gap: 10,
  },
  iconPrimary: {
    border: "none",
    borderRadius: 12,
    background: "#0f172a",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  tagList: {
    marginTop: 16,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  tagItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    padding: 12,
    borderRadius: 14,
    border: "1px solid #e5e7eb",
    background: "#f8fafc",
  },
  tagItemActive: {
    background: "#eef2ff",
    border: "1px solid #c7d2fe",
  },
  tagNameButton: {
    flex: 1,
    textAlign: "left",
    border: "none",
    background: "transparent",
    color: "#0f172a",
    fontWeight: 700,
  },
  iconButton: {
    width: 30,
    height: 30,
    border: "none",
    borderRadius: 10,
    background: "transparent",
    color: "#64748b",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 16,
  },
  statBox: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    padding: 16,
  },
  statLabel: {
    fontSize: 13,
    color: "#64748b",
  },
  statValue: {
    marginTop: 8,
    fontSize: 28,
    fontWeight: 800,
    color: "#0f172a",
  },
  sessionList: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  sessionItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: "12px 14px",
  },
  sessionTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: "#0f172a",
  },
  sessionMeta: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748b",
  },
  emptyText: {
    color: "#64748b",
    fontSize: 14,
  },
};