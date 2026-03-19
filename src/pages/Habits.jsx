import { useEffect, useMemo, useState } from "react";
import { Repeat2, Plus, Trash2, Flame } from "lucide-react";

const STORAGE_KEY = "life_dashboard_habits_v1";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return isMobile;
}

const defaultHabitsData = {
  habits: [
    {
      id: crypto.randomUUID(),
      name: "英语",
      color: "#4f46e5",
      records: {},
    },
    {
      id: crypto.randomUUID(),
      name: "健身",
      color: "#16a34a",
      records: {},
    },
    {
      id: crypto.randomUUID(),
      name: "论文",
      color: "#ea580c",
      records: {},
    },
  ],
};

function getSavedHabitsData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultHabitsData;
  try {
    return JSON.parse(raw);
  } catch {
    return defaultHabitsData;
  }
}

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function getPastDays(count) {
  const days = [];
  const today = new Date();

  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }

  return days;
}

function calcStreak(records) {
  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);

    if (records[key]) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
}

function calcWeekRate(records) {
  const days = getPastDays(7);
  const done = days.filter((d) => records[d]).length;
  return Math.round((done / 7) * 100);
}

export default function Habits() {
  const [data, setData] = useState(getSavedHabitsData);
  const [newHabit, setNewHabit] = useState("");
  const isMobile = useIsMobile();
  const today = getToday();
  const heatmapDays = useMemo(() => getPastDays(28), []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const { habits } = data;

  function addHabit() {
    if (!newHabit.trim()) return;

    const colors = ["#4f46e5", "#16a34a", "#ea580c", "#dc2626", "#0891b2"];
    const color = colors[habits.length % colors.length];

    setData((prev) => ({
      ...prev,
      habits: [
        {
          id: crypto.randomUUID(),
          name: newHabit.trim(),
          color,
          records: {},
        },
        ...prev.habits,
      ],
    }));

    setNewHabit("");
  }

  function deleteHabit(id) {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  }

  function updateHabitName(id, value) {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === id ? { ...h, name: value } : h
      ),
    }));
  }

  function toggleToday(id) {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h;

        const nextRecords = { ...h.records };
        if (nextRecords[today]) {
          delete nextRecords[today];
        } else {
          nextRecords[today] = true;
        }

        return { ...h, records: nextRecords };
      }),
    }));
  }

  return (
    <div style={styles.page}>
      <div style={styles.headerCard}>
        <div style={styles.headerTop}>
          <div style={styles.iconWrap}>
            <Repeat2 size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ ...styles.title, ...(isMobile ? styles.titleMobile : {}) }}>
              习惯追踪
            </div>
            <div style={styles.sub}>把坚持这件事，看得见。</div>
          </div>
        </div>

        <div
          style={{
            ...styles.addRow,
            ...(isMobile ? styles.addRowMobile : {}),
          }}
        >
          <input
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            placeholder="添加一个习惯，比如：背单词"
            style={styles.input}
          />
          <button onClick={addHabit} style={styles.primaryButton}>
            <Plus size={16} />
            {!isMobile ? "添加习惯" : ""}
          </button>
        </div>
      </div>

      <div
        style={{
          ...styles.grid,
          ...(isMobile ? styles.gridMobile : {}),
        }}
      >
        {habits.map((habit) => {
          const streak = calcStreak(habit.records);
          const weekRate = calcWeekRate(habit.records);
          const doneToday = !!habit.records[today];

          return (
            <div key={habit.id} style={styles.card}>
              <div style={styles.cardTop}>
                <input
                  value={habit.name}
                  onChange={(e) => updateHabitName(habit.id, e.target.value)}
                  style={styles.cardTitleInput}
                />

                <button
                  onClick={() => deleteHabit(habit.id)}
                  style={styles.iconButton}
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div style={styles.statsRow}>
                <div style={styles.statBox}>
                  <div style={styles.statLabel}>连续天数</div>
                  <div style={styles.statValue}>
                    <Flame size={16} />
                    {streak}
                  </div>
                </div>

                <div style={styles.statBox}>
                  <div style={styles.statLabel}>本周完成率</div>
                  <div style={styles.statValue}>{weekRate}%</div>
                </div>
              </div>

              <button
                onClick={() => toggleToday(habit.id)}
                style={{
                  ...styles.toggleButton,
                  ...(doneToday ? { background: habit.color } : {}),
                }}
              >
                {doneToday ? "今天已完成" : "标记今天完成"}
              </button>

              <div style={styles.heatmapWrap}>
                <div style={styles.heatmapTitle}>最近 28 天</div>
                <div style={styles.heatmapGrid}>
                  {heatmapDays.map((day) => {
                    const active = !!habit.records[day];
                    return (
                      <div
                        key={day}
                        title={day}
                        style={{
                          ...styles.heatCell,
                          background: active ? habit.color : "#e5e7eb",
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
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
    marginBottom: 16,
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

  titleMobile: {
    fontSize: 20,
  },

  sub: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
  },

  addRow: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 140px",
    gap: 10,
  },

  addRowMobile: {
    gridTemplateColumns: "minmax(0, 1fr) 52px",
  },

  input: {
    width: "100%",
    border: "1px solid #dbe2ea",
    borderRadius: 14,
    padding: "12px 14px",
    outline: "none",
    fontSize: 14,
    background: "white",
    minWidth: 0,
  },

  primaryButton: {
    border: "none",
    borderRadius: 14,
    background: "#0f172a",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    fontWeight: 700,
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 16,
  },

  gridMobile: {
    gridTemplateColumns: "1fr",
  },

  card: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    padding: 18,
    boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
    overflow: "hidden",
  },

  cardTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  cardTitleInput: {
    width: "100%",
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: 20,
    fontWeight: 800,
    color: "#0f172a",
  },

  iconButton: {
    width: 32,
    height: 32,
    border: "none",
    borderRadius: 10,
    background: "transparent",
    color: "#64748b",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  statsRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 12,
    marginTop: 16,
  },

  statBox: {
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 14,
  },

  statLabel: {
    fontSize: 12,
    color: "#64748b",
  },

  statValue: {
    marginTop: 8,
    fontSize: 22,
    fontWeight: 800,
    color: "#0f172a",
    display: "flex",
    alignItems: "center",
    gap: 6,
  },

  toggleButton: {
    marginTop: 16,
    width: "100%",
    border: "none",
    borderRadius: 14,
    background: "#0f172a",
    color: "white",
    padding: "12px 14px",
    fontWeight: 700,
  },

  heatmapWrap: {
    marginTop: 16,
  },

  heatmapTitle: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 10,
  },

  heatmapGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    gap: 8,
  },

  heatCell: {
    width: "100%",
    aspectRatio: "1 / 1",
    borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.6)",
  },
};