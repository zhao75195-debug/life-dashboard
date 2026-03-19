import { useEffect, useMemo, useState } from "react";
import {
  Star,
  CheckSquare,
  BarChart3,
  Plus,
  Trash2,
} from "lucide-react";
import FloatingSchedule from "../components/FloatingSchedule";

const STORAGE_KEY = "life_dashboard_home_v1";

const defaultHomeData = {
  profile: {
    title: "生活管理器",
    name: "梦入酒",
    motto: "大家好呀，今天来点大家想看的东西",
    level: 1,
    exp: 0,
  },
  todayTasks: [
    { id: crypto.randomUUID(), text: "英语 1 小时", done: false },
    { id: crypto.randomUUID(), text: "健身 1.5 小时", done: false },
    { id: crypto.randomUUID(), text: "推进论文", done: false },
  ],
  mainTasks: [
    {
      id: crypto.randomUUID(),
      title: "毕业论文 UNET",
      desc: "6 月前完成",
      progress: 20,
      total: 100,
    },
    {
      id: crypto.randomUUID(),
      title: "软件工程补考",
      desc: "稳步复习。",
      progress: 10,
      total: 100,
    },
    {
      id: crypto.randomUUID(),
      title: "密码学课程",
      desc: "上课、复盘、准备考试。",
      progress: 25,
      total: 100,
    },
  ],
  schedule: [
    { id: crypto.randomUUID(), time: "07:30", task: "英语", done: false },
    { id: crypto.randomUUID(), time: "08:30", task: "实习 / 工作", done: false },
    { id: crypto.randomUUID(), time: "17:30", task: "健身", done: false },
    { id: crypto.randomUUID(), time: "20:00", task: "论文 / 课程复习", done: false },
  ],
};

function getSavedHomeData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultHomeData;
  try {
    return JSON.parse(raw);
  } catch {
    return defaultHomeData;
  }
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return isMobile;
}

export default function Home() {
  const [data, setData] = useState(getSavedHomeData);
  const [newTodayTask, setNewTodayTask] = useState("");
  const [newMainTask, setNewMainTask] = useState("");
  const isMobile = useIsMobile();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const { profile, todayTasks, mainTasks, schedule } = data;

  const todayDone = todayTasks.filter((t) => t.done).length;
  const todayPercent = todayTasks.length
    ? Math.round((todayDone / todayTasks.length) * 100)
    : 0;

  const overallPercent = useMemo(() => {
    if (!mainTasks.length) return 0;
    const sum = mainTasks.reduce((acc, task) => {
      return acc + (task.total ? (task.progress / task.total) * 100 : 0);
    }, 0);
    return Math.round(sum / mainTasks.length);
  }, [mainTasks]);

  function updateProfile(field, value) {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, [field]: value },
    }));
  }

  function addExp(amount) {
    setData((prev) => {
      const nextExp = prev.profile.exp + amount;
      const nextLevel = Math.floor(nextExp / 100) + 1;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          exp: nextExp,
          level: nextLevel,
        },
      };
    });
  }

  function toggleTodayTask(id) {
    const target = todayTasks.find((t) => t.id === id);
    if (target && !target.done) addExp(10);

    setData((prev) => ({
      ...prev,
      todayTasks: prev.todayTasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      ),
    }));
  }

  function addTodayTask() {
    if (!newTodayTask.trim()) return;
    setData((prev) => ({
      ...prev,
      todayTasks: [
        ...prev.todayTasks,
        {
          id: crypto.randomUUID(),
          text: newTodayTask.trim(),
          done: false,
        },
      ],
    }));
    setNewTodayTask("");
  }

  function deleteTodayTask(id) {
    setData((prev) => ({
      ...prev,
      todayTasks: prev.todayTasks.filter((task) => task.id !== id),
    }));
  }

  function updateTodayTaskText(id, value) {
    setData((prev) => ({
      ...prev,
      todayTasks: prev.todayTasks.map((t) =>
        t.id === id ? { ...t, text: value } : t
      ),
    }));
  }

  function updateMainTask(id, field, value) {
    setData((prev) => ({
      ...prev,
      mainTasks: prev.mainTasks.map((task) =>
        task.id === id ? { ...task, [field]: value } : task
      ),
    }));
  }

  function addMainTask() {
    if (!newMainTask.trim()) return;
    setData((prev) => ({
      ...prev,
      mainTasks: [
        {
          id: crypto.randomUUID(),
          title: newMainTask.trim(),
          desc: "新的主线任务简介",
          progress: 0,
          total: 100,
        },
        ...prev.mainTasks,
      ],
    }));
    setNewMainTask("");
  }

  function deleteMainTask(id) {
    setData((prev) => ({
      ...prev,
      mainTasks: prev.mainTasks.filter((task) => task.id !== id),
    }));
  }

  function updateSchedule(id, field, value) {
    setData((prev) => ({
      ...prev,
      schedule: prev.schedule.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  }

  function addSchedule() {
    setData((prev) => ({
      ...prev,
      schedule: [
        ...prev.schedule,
        {
          id: crypto.randomUUID(),
          time: "21:00",
          task: "新安排",
          done: false,
        },
      ],
    }));
  }

  function deleteSchedule(id) {
    setData((prev) => ({
      ...prev,
      schedule: prev.schedule.filter((item) => item.id !== id),
    }));
  }

  function toggleSchedule(id) {
    setData((prev) => ({
      ...prev,
      schedule: prev.schedule.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      ),
    }));
  }

  return (
    <div style={styles.page}>
      <FloatingSchedule
        schedule={schedule}
        onToggle={toggleSchedule}
        onUpdate={updateSchedule}
        onDelete={deleteSchedule}
        onAdd={addSchedule}
      />

      <div style={styles.heroCard}>
        <div
          style={{
            ...styles.heroTop,
            ...(isMobile ? styles.heroTopMobile : {}),
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <input
              value={profile.title}
              onChange={(e) => updateProfile("title", e.target.value)}
              style={{
                ...styles.bigTitleInput,
                ...(isMobile ? styles.bigTitleInputMobile : {}),
              }}
            />
            <div style={styles.heroName}>{profile.name}</div>
            <textarea
              value={profile.motto}
              onChange={(e) => updateProfile("motto", e.target.value)}
              style={styles.mottoInput}
            />
          </div>

          <div
            style={{
              ...styles.levelCard,
              ...(isMobile ? styles.levelCardMobile : {}),
            }}
          >
            <div style={styles.levelRow}>
              <Star size={18} />
              <span>Lv.{profile.level}</span>
            </div>
            <div style={styles.expText}>EXP：{profile.exp}</div>
            <div style={styles.progressOuter}>
              <div
                style={{
                  ...styles.progressInner,
                  width: `${profile.exp % 100}%`,
                }}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            ...styles.statsGrid,
            ...(isMobile ? styles.statsGridMobile : {}),
          }}
        >
          <div style={styles.statBox}>
            <div style={styles.statLabel}>总体推进</div>
            <div style={styles.statValue}>{overallPercent}%</div>
          </div>
          <div style={styles.statBox}>
            <div style={styles.statLabel}>今日完成度</div>
            <div style={styles.statValue}>{todayPercent}%</div>
          </div>
          <div style={styles.statBox}>
            <div style={styles.statLabel}>主线任务数</div>
            <div style={styles.statValue}>{mainTasks.length}</div>
          </div>
          <div style={styles.statBox}>
            <div style={styles.statLabel}>今日安排数</div>
            <div style={styles.statValue}>{schedule.length}</div>
          </div>
        </div>
      </div>

      <div
        style={{
          ...styles.grid,
          ...(isMobile ? styles.gridMobile : {}),
        }}
      >
        <div style={styles.leftColumn}>
          <div style={styles.card}>
            <div style={styles.sectionHeader}>
              <div style={styles.iconWrap}>
                <CheckSquare size={16} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={styles.sectionTitle}>今日任务</div>
                <div style={styles.sectionSub}>今天只盯住最重要的几件事</div>
              </div>
            </div>

            <div style={styles.list}>
              {todayTasks.map((task) => (
                <div key={task.id} style={styles.todoItem}>
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTodayTask(task.id)}
                  />
                  <input
                    value={task.text}
                    onChange={(e) => updateTodayTaskText(task.id, e.target.value)}
                    style={styles.todoInput}
                  />
                  <button
                    onClick={() => deleteTodayTask(task.id)}
                    style={styles.iconButton}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div
              style={{
                ...styles.addRow,
                ...(isMobile ? styles.addRowMobile : {}),
              }}
            >
              <input
                value={newTodayTask}
                onChange={(e) => setNewTodayTask(e.target.value)}
                placeholder="输入新的今日任务"
                style={styles.textInput}
              />
              <button
                onClick={addTodayTask}
                style={{
                  ...styles.primaryButton,
                  ...(isMobile ? styles.primaryButtonMobile : {}),
                }}
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.sectionHeader}>
            <div style={styles.iconWrap}>
              <BarChart3 size={16} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={styles.sectionTitle}>主线任务</div>
              <div style={styles.sectionSub}>长期目标</div>
            </div>
          </div>

          <div
            style={{
              ...styles.addRow,
              ...(isMobile ? styles.addRowMobile : {}),
            }}
          >
            <input
              value={newMainTask}
              onChange={(e) => setNewMainTask(e.target.value)}
              placeholder="输入新的主线任务"
              style={styles.textInput}
            />
            <button
              onClick={addMainTask}
              style={{
                ...styles.primaryButton,
                ...(isMobile ? styles.primaryButtonMobile : {}),
              }}
            >
              <Plus size={16} />
            </button>
          </div>

          <div
            style={{
              ...styles.mainTaskList,
              ...(isMobile ? styles.mainTaskListMobile : {}),
            }}
          >
            {mainTasks.map((task) => {
              const percent = task.total
                ? Math.round((task.progress / task.total) * 100)
                : 0;

              return (
                <div key={task.id} style={styles.mainTaskCard}>
                  <div style={styles.mainTaskTop}>
                    <input
                      value={task.title}
                      onChange={(e) =>
                        updateMainTask(task.id, "title", e.target.value)
                      }
                      style={styles.mainTaskTitle}
                    />
                    <button
                      onClick={() => deleteMainTask(task.id)}
                      style={styles.iconButton}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <textarea
                    value={task.desc}
                    onChange={(e) =>
                      updateMainTask(task.id, "desc", e.target.value)
                    }
                    style={styles.taskDesc}
                  />

                  <div style={styles.progressInfo}>
                    <span>进度</span>
                    <span>{percent}%</span>
                  </div>

                  <div style={styles.progressOuter}>
                    <div
                      style={{
                        ...styles.progressInner,
                        width: `${percent}%`,
                      }}
                    />
                  </div>

                  <div
                    style={{
                      ...styles.numberRow,
                      ...(isMobile ? styles.numberRowMobile : {}),
                    }}
                  >
                    <input
                      type="number"
                      min={0}
                      value={task.progress}
                      onChange={(e) =>
                        updateMainTask(
                          task.id,
                          "progress",
                          Math.max(0, Number(e.target.value))
                        )
                      }
                      style={styles.smallNumberInput}
                    />
                    <span>/</span>
                    <input
                      type="number"
                      min={1}
                      value={task.total}
                      onChange={(e) =>
                        updateMainTask(
                          task.id,
                          "total",
                          Math.max(1, Number(e.target.value))
                        )
                      }
                      style={styles.smallNumberInput}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 24,
    paddingRight: 0,
    minWidth: 0,
  },

  heroCard: {
    background: "rgba(255,255,255,0.88)",
    border: "1px solid #e5e7eb",
    borderRadius: 28,
    padding: 24,
    boxShadow: "0 10px 30px rgba(15,23,42,0.06)",
    minWidth: 0,
    overflow: "hidden",
  },

  heroTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: 20,
    flexWrap: "wrap",
    minWidth: 0,
  },

  heroTopMobile: {
    flexDirection: "column",
    alignItems: "stretch",
  },

  bigTitleInput: {
    width: "100%",
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: 36,
    fontWeight: 800,
    color: "#0f172a",
    padding: 0,
    minWidth: 0,
    lineHeight: 1.2,
  },

  bigTitleInputMobile: {
    fontSize: 24,
  },

  heroName: {
    marginTop: 8,
    fontSize: 16,
    color: "#475569",
    fontWeight: 600,
    wordBreak: "break-word",
  },

  mottoInput: {
    marginTop: 14,
    width: "100%",
    minHeight: 84,
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    padding: 14,
    background: "#f8fafc",
    outline: "none",
    resize: "vertical",
    fontSize: 14,
    minWidth: 0,
  },

  levelCard: {
    minWidth: 240,
    background: "#0f172a",
    color: "white",
    borderRadius: 22,
    padding: 18,
    alignSelf: "flex-start",
    flexShrink: 0,
  },

  levelCardMobile: {
    minWidth: 0,
    width: "100%",
  },

  levelRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontWeight: 700,
    fontSize: 18,
  },

  expText: {
    marginTop: 10,
    marginBottom: 10,
    fontSize: 14,
    opacity: 0.9,
  },

  statsGrid: {
    marginTop: 20,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 14,
    minWidth: 0,
  },

  statsGridMobile: {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },

  statBox: {
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    padding: 16,
    minWidth: 0,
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
    wordBreak: "break-word",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "360px minmax(0, 1fr)",
    gap: 24,
    minWidth: 0,
  },

  gridMobile: {
    gridTemplateColumns: "1fr",
  },

  leftColumn: {
    display: "flex",
    flexDirection: "column",
    gap: 24,
    minWidth: 0,
  },

  card: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 24,
    padding: 20,
    boxShadow: "0 10px 30px rgba(15,23,42,0.05)",
    minWidth: 0,
    overflow: "hidden",
  },

  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
    minWidth: 0,
  },

  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    background: "#eef2ff",
    color: "#4338ca",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: "#0f172a",
    lineHeight: 1.2,
  },

  sectionSub: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 2,
    lineHeight: 1.4,
  },

  list: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    minWidth: 0,
  },

  todoItem: {
    display: "grid",
    gridTemplateColumns: "20px minmax(0, 1fr) 36px",
    alignItems: "center",
    gap: 10,
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    background: "#fff",
    padding: "10px 12px",
    minWidth: 0,
  },

  todoInput: {
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: 14,
    color: "#0f172a",
    minWidth: 0,
    width: "100%",
  },

  addRow: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 56px",
    gap: 10,
    marginTop: 8,
    minWidth: 0,
  },

  addRowMobile: {
    gridTemplateColumns: "minmax(0, 1fr) 52px",
  },

  textInput: {
    border: "1px solid #dbe2ea",
    borderRadius: 14,
    padding: "12px 14px",
    outline: "none",
    fontSize: 14,
    background: "white",
    minWidth: 0,
    width: "100%",
  },

  primaryButton: {
    border: "none",
    borderRadius: 14,
    background: "#0f172a",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
  },

  primaryButtonMobile: {
    minHeight: 48,
  },

  iconButton: {
    width: 32,
    height: 32,
    border: "none",
    borderRadius: 10,
    background: "transparent",
    color: "#64748b",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  mainTaskList: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 16,
    marginTop: 18,
    minWidth: 0,
  },

  mainTaskListMobile: {
    gridTemplateColumns: "1fr",
  },

  mainTaskCard: {
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    padding: 16,
    minWidth: 0,
    overflow: "hidden",
  },

  mainTaskTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    minWidth: 0,
  },

  mainTaskTitle: {
    width: "100%",
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: 18,
    fontWeight: 700,
    color: "#0f172a",
    minWidth: 0,
  },

  taskDesc: {
    width: "100%",
    minHeight: 76,
    marginTop: 10,
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 10,
    outline: "none",
    background: "white",
    resize: "vertical",
    fontSize: 14,
    color: "#334155",
    minWidth: 0,
  },

  progressInfo: {
    marginTop: 12,
    marginBottom: 8,
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    fontSize: 13,
    color: "#475569",
  },

  progressOuter: {
    width: "100%",
    height: 12,
    borderRadius: 999,
    background: "#e2e8f0",
    overflow: "hidden",
  },

  progressInner: {
    height: "100%",
    borderRadius: 999,
    background: "linear-gradient(90deg,#0f172a,#4f46e5)",
  },

  numberRow: {
    marginTop: 12,
    display: "flex",
    alignItems: "center",
    gap: 10,
    color: "#64748b",
    flexWrap: "wrap",
  },

  numberRowMobile: {
    justifyContent: "flex-start",
  },

  smallNumberInput: {
    width: 80,
    border: "1px solid #dbe2ea",
    borderRadius: 12,
    padding: "8px 10px",
    outline: "none",
    background: "white",
    minWidth: 0,
  },
};