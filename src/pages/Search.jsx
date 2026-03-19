import { useMemo, useState } from "react";
import { Search as SearchIcon, CalendarDays, NotebookPen, Dumbbell, Repeat2, House } from "lucide-react";

const HOME_KEY = "life_dashboard_home_v1";
const CALENDAR_KEY = "life_dashboard_calendar_v1";
const DIARY_KEY = "life_dashboard_diary_v1";
const FITNESS_KEY = "life_dashboard_fitness_v1";
const HABITS_KEY = "life_dashboard_habits_v1";

function safeParse(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function includesKeyword(value, keyword) {
  return String(value || "").toLowerCase().includes(keyword.toLowerCase());
}

export default function SearchPage() {
  const [keyword, setKeyword] = useState("");

  const results = useMemo(() => {
    const q = keyword.trim();
    if (!q) return [];

    const home = safeParse(HOME_KEY, {
      todayTasks: [],
      mainTasks: [],
      schedule: [],
    });

    const calendar = safeParse(CALENDAR_KEY, {
      events: [],
    });

    const diary = safeParse(DIARY_KEY, {
      entries: [],
    });

    const fitness = safeParse(FITNESS_KEY, {
      plans: [],
      meals: [],
    });

    const habits = safeParse(HABITS_KEY, {
      habits: [],
    });

    const merged = [];

    (home.todayTasks || []).forEach((item) => {
      if (includesKeyword(item.text, q)) {
        merged.push({
          type: "todayTask",
          section: "首页 / 今日任务",
          title: item.text || "未命名任务",
          desc: item.done ? "状态：已完成" : "状态：未完成",
          icon: "home",
        });
      }
    });

    (home.mainTasks || []).forEach((item) => {
      if (includesKeyword(item.title, q) || includesKeyword(item.desc, q)) {
        merged.push({
          type: "mainTask",
          section: "首页 / 主线任务",
          title: item.title || "未命名主线任务",
          desc: `${item.desc || "无描述"}｜进度 ${item.progress || 0}/${item.total || 0}`,
          icon: "home",
        });
      }
    });

    (home.schedule || []).forEach((item) => {
      if (includesKeyword(item.task, q) || includesKeyword(item.time, q)) {
        merged.push({
          type: "schedule",
          section: "首页 / 每日日程",
          title: item.task || "未命名日程",
          desc: `${item.time || "无时间"}｜${item.done ? "已完成" : "未完成"}`,
          icon: "home",
        });
      }
    });

    (calendar.events || []).forEach((item) => {
      if (includesKeyword(item.title, q) || includesKeyword(item.note, q) || includesKeyword(item.date, q)) {
        merged.push({
          type: "calendarEvent",
          section: "日历 / 时间节点",
          title: item.title || "未命名事件",
          desc: `${item.date || "无日期"}｜${item.note || "无备注"}`,
          icon: "calendar",
        });
      }
    });

    (diary.entries || []).forEach((item) => {
      if (
        includesKeyword(item.title, q) ||
        includesKeyword(item.tags, q) ||
        includesKeyword(item.content, q) ||
        includesKeyword(item.date, q)
      ) {
        merged.push({
          type: "diaryEntry",
          section: "日记 / 记录",
          title: item.title || "未命名日记",
          desc: `${item.date || "无日期"}｜${item.tags || "无标签"}`,
          icon: "diary",
        });
      }
    });

    (fitness.plans || []).forEach((plan) => {
      if (includesKeyword(plan.day, q)) {
        merged.push({
          type: "fitnessPlan",
          section: "健身 / 训练计划",
          title: plan.day || "未命名训练日",
          desc: `动作数：${plan.items?.length || 0}`,
          icon: "fitness",
        });
      }

      (plan.items || []).forEach((item) => {
        if (
          includesKeyword(item.name, q) ||
          includesKeyword(item.weight, q) ||
          includesKeyword(item.sets, q)
        ) {
          merged.push({
            type: "fitnessItem",
            section: "健身 / 训练动作",
            title: item.name || "未命名动作",
            desc: `${plan.day || "未命名训练日"}｜${item.weight || "无重量"}｜${item.sets || "无组数"}`,
            icon: "fitness",
          });
        }
      });
    });

    (fitness.meals || []).forEach((item) => {
      if (includesKeyword(item.meal, q) || includesKeyword(item.content, q)) {
        merged.push({
          type: "meal",
          section: "健身 / 食谱安排",
          title: item.meal || "未命名餐次",
          desc: item.content || "无内容",
          icon: "fitness",
        });
      }
    });

    (habits.habits || []).forEach((item) => {
      if (includesKeyword(item.name, q)) {
        merged.push({
          type: "habit",
          section: "习惯 / 追踪",
          title: item.name || "未命名习惯",
          desc: `累计记录天数：${Object.keys(item.records || {}).length}`,
          icon: "habit",
        });
      }
    });

    return merged;
  }, [keyword]);

  function renderIcon(icon) {
    switch (icon) {
      case "calendar":
        return <CalendarDays size={16} />;
      case "diary":
        return <NotebookPen size={16} />;
      case "fitness":
        return <Dumbbell size={16} />;
      case "habit":
        return <Repeat2 size={16} />;
      case "home":
      default:
        return <House size={16} />;
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.headerCard}>
        <div style={styles.headerTop}>
          <div style={styles.iconWrap}>
            <SearchIcon size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={styles.title}>全局搜索</div>
            <div style={styles.sub}>把任务、日记、事件、习惯都连起来搜。</div>
          </div>
        </div>

        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜索关键词，比如：论文 / 健身 / 实习 / 英语"
          style={styles.searchInput}
        />
      </div>

      {!keyword.trim() ? (
        <div style={styles.emptyCard}>输入关键词后开始搜索。</div>
      ) : results.length === 0 ? (
        <div style={styles.emptyCard}>没有找到相关内容。</div>
      ) : (
        <div style={styles.resultList}>
          {results.map((item, index) => (
            <div key={`${item.type}-${index}`} style={styles.resultCard}>
              <div style={styles.resultTop}>
                <div style={styles.resultIcon}>{renderIcon(item.icon)}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={styles.resultTitle}>{item.title}</div>
                  <div style={styles.resultSection}>{item.section}</div>
                </div>
              </div>
              <div style={styles.resultDesc}>{item.desc}</div>
            </div>
          ))}
        </div>
      )}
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

  sub: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
  },

  searchInput: {
    width: "100%",
    border: "1px solid #dbe2ea",
    borderRadius: 16,
    padding: "14px 16px",
    outline: "none",
    fontSize: 15,
    background: "white",
  },

  emptyCard: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    padding: 20,
    color: "#64748b",
    fontSize: 14,
  },

  resultList: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },

  resultCard: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    padding: 18,
    boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
  },

  resultTop: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
  },

  resultIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    background: "#f1f5f9",
    color: "#334155",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  resultTitle: {
    fontSize: 17,
    fontWeight: 800,
    color: "#0f172a",
    lineHeight: 1.3,
    wordBreak: "break-word",
  },

  resultSection: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748b",
  },

  resultDesc: {
    marginTop: 12,
    fontSize: 14,
    color: "#475569",
    lineHeight: 1.7,
    wordBreak: "break-word",
  },
};