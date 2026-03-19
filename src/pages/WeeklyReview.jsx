import { useMemo } from "react";
import {
  ChartColumn,
  CalendarClock,
  NotebookPen,
  Dumbbell,
  Repeat2,
  Clock3,
} from "lucide-react";

const HOME_KEY = "life_dashboard_home_v1";
const CALENDAR_KEY = "life_dashboard_calendar_v1";
const DIARY_KEY = "life_dashboard_diary_v1";
const FITNESS_KEY = "life_dashboard_fitness_v1";
const HABITS_KEY = "life_dashboard_habits_v1";
const POMODORO_KEY = "life_dashboard_pomodoro_v1";

function safeParse(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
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

function isInPast7Days(dateStr) {
  if (!dateStr) return false;
  return getPastDays(7).includes(dateStr);
}

function calcHabitWeekRate(records) {
  const days = getPastDays(7);
  const done = days.filter((d) => records?.[d]).length;
  return Math.round((done / 7) * 100);
}

export default function WeeklyReview() {
  const data = useMemo(() => {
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

    const pomodoro = safeParse(POMODORO_KEY, {
      sessions: [],
    });

    const completedTodayTasks = (home.todayTasks || []).filter((t) => t.done).length;
    const totalTodayTasks = (home.todayTasks || []).length;

    const mainTaskProgress = (home.mainTasks || []).length
      ? Math.round(
          (home.mainTasks || []).reduce((acc, task) => {
            const percent = task.total ? (task.progress / task.total) * 100 : 0;
            return acc + percent;
          }, 0) / home.mainTasks.length
        )
      : 0;

    const weekDiaryCount = (diary.entries || []).filter((entry) =>
      isInPast7Days(entry.date)
    ).length;

    const weekEventCount = (calendar.events || []).filter((event) =>
      isInPast7Days(event.date)
    ).length;

    const habitRates = (habits.habits || []).map((habit) =>
      calcHabitWeekRate(habit.records || {})
    );

    const avgHabitRate = habitRates.length
      ? Math.round(habitRates.reduce((a, b) => a + b, 0) / habitRates.length)
      : 0;

    const totalHabits = (habits.habits || []).length;
    const workoutPlanCount = (fitness.plans || []).length;
    const mealPlanCount = (fitness.meals || []).length;

    const weekSessions = (pomodoro.sessions || []).filter((s) => isInPast7Days(s.date));
    const weekFocusCount = weekSessions.length;
    const weekFocusMinutes = weekSessions.reduce((sum, s) => sum + (s.minutes || 0), 0);

    const focusByDay = getPastDays(7).map((date) => {
      const total = weekSessions
        .filter((s) => s.date === date)
        .reduce((sum, s) => sum + (s.minutes || 0), 0);
      return {
        date,
        label: date.slice(5),
        minutes: total,
      };
    });

    const focusByTagMap = {};
    weekSessions.forEach((s) => {
      const key = s.tag || "未分类";
      focusByTagMap[key] = (focusByTagMap[key] || 0) + (s.minutes || 0);
    });

    const focusByTag = Object.entries(focusByTagMap)
      .map(([tag, minutes]) => ({
        tag,
        minutes,
        percent: weekFocusMinutes ? Math.round((minutes / weekFocusMinutes) * 100) : 0,
      }))
      .sort((a, b) => b.minutes - a.minutes);

    let summary = "这周整体还算平稳。";

    if (weekFocusMinutes >= 600 && avgHabitRate >= 70) {
      summary =
        "这周你的专注投入和习惯执行都比较稳定，说明系统已经开始真正服务于你的日常推进。";
    } else if (weekFocusMinutes >= 300) {
      summary =
        "这周你已经有比较明确的专注记录，说明番茄钟体系开始起作用了。接下来重点是让习惯完成率继续往上走。";
    } else if (weekFocusMinutes > 0) {
      summary =
        "这周已经开始有专注记录，但还没有完全形成稳定节奏。下一步建议固定 1 到 2 个高频专注主题。";
    } else {
      summary =
        "这周还没有形成明显的专注沉淀。先把番茄钟真正用起来，再让周复盘变得更有参考价值。";
    }

    return {
      completedTodayTasks,
      totalTodayTasks,
      mainTaskProgress,
      weekDiaryCount,
      weekEventCount,
      avgHabitRate,
      totalHabits,
      workoutPlanCount,
      mealPlanCount,
      weekFocusCount,
      weekFocusMinutes,
      focusByDay,
      focusByTag,
      summary,
    };
  }, []);

  const maxDayMinutes = Math.max(...data.focusByDay.map((d) => d.minutes), 1);

  return (
    <div style={styles.page}>
      <div style={styles.headerCard}>
        <div style={styles.headerTop}>
          <div style={styles.iconWrap}>
            <ChartColumn size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={styles.title}>周复盘</div>
            <div style={styles.sub}>只有二十年如一日，方有一日胜二十年</div>
          </div>
        </div>
      </div>

      <div style={styles.grid}>
        <div style={styles.statCard}>
          <div style={styles.statHead}>
            <CalendarClock size={16} />
            <span>本周事件数</span>
          </div>
          <div style={styles.statValue}>{data.weekEventCount}</div>
          <div style={styles.statDesc}>最近 7 天记录到的时间节点数量</div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statHead}>
            <NotebookPen size={16} />
            <span>本周日记数</span>
          </div>
          <div style={styles.statValue}>{data.weekDiaryCount}</div>
          <div style={styles.statDesc}>最近 7 天写下的日记篇数</div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statHead}>
            <Repeat2 size={16} />
            <span>习惯平均完成率</span>
          </div>
          <div style={styles.statValue}>{data.avgHabitRate}%</div>
          <div style={styles.statDesc}>所有习惯最近 7 天的平均完成情况</div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statHead}>
            <Clock3 size={16} />
            <span>本周专注时长</span>
          </div>
          <div style={styles.statValue}>{data.weekFocusMinutes} 分钟</div>
          <div style={styles.statDesc}>番茄钟累计专注分钟数</div>
        </div>
      </div>

      <div style={styles.bottomGrid}>
        <div style={styles.card}>
          <div style={styles.cardTitle}>当前系统状态</div>

          <div style={styles.infoRow}>
            <span>今日任务完成</span>
            <strong>
              {data.completedTodayTasks} / {data.totalTodayTasks}
            </strong>
          </div>

          <div style={styles.infoRow}>
            <span>主线任务平均推进</span>
            <strong>{data.mainTaskProgress}%</strong>
          </div>

          <div style={styles.infoRow}>
            <span>当前习惯总数</span>
            <strong>{data.totalHabits}</strong>
          </div>

          <div style={styles.infoRow}>
            <span>当前饮食计划数</span>
            <strong>{data.mealPlanCount}</strong>
          </div>

          <div style={styles.infoRow}>
            <span>本周专注次数</span>
            <strong>{data.weekFocusCount}</strong>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>自动总结</div>
          <div style={styles.summaryBox}>{data.summary}</div>
        </div>
      </div>

      <div style={styles.chartGrid}>
        <div style={styles.card}>
          <div style={styles.cardTitle}>最近 7 天专注时长</div>
          <div style={styles.barChart}>
            {data.focusByDay.map((item) => (
              <div key={item.date} style={styles.barCol}>
                <div style={styles.barValue}>{item.minutes}</div>
                <div style={styles.barTrack}>
                  <div
                    style={{
                      ...styles.barFill,
                      height: `${(item.minutes / maxDayMinutes) * 100}%`,
                    }}
                  />
                </div>
                <div style={styles.barLabel}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>本周专注分类占比</div>
          <div style={styles.categoryList}>
            {data.focusByTag.length ? (
              data.focusByTag.map((item) => (
                <div key={item.tag} style={styles.categoryItem}>
                  <div style={styles.categoryTop}>
                    <span>{item.tag}</span>
                    <strong>
                      {item.minutes} 分钟 / {item.percent}%
                    </strong>
                  </div>
                  <div style={styles.progressTrack}>
                    <div
                      style={{
                        ...styles.progressFill,
                        width: `${item.percent}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div style={styles.emptyText}>这周还没有番茄钟专注记录。</div>
            )}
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
    lineHeight: 1.5,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 16,
  },
  statCard: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    padding: 18,
    boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
  },
  statHead: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 14,
    color: "#475569",
    fontWeight: 700,
  },
  statValue: {
    marginTop: 16,
    fontSize: 32,
    fontWeight: 800,
    color: "#0f172a",
  },
  statDesc: {
    marginTop: 8,
    fontSize: 13,
    color: "#64748b",
    lineHeight: 1.5,
  },
  bottomGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 16,
  },
  chartGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 16,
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
  infoRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: "12px 0",
    borderBottom: "1px solid #eef2f7",
    color: "#475569",
    fontSize: 14,
  },
  summaryBox: {
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 16,
    fontSize: 14,
    color: "#334155",
    lineHeight: 1.8,
  },
  barChart: {
    display: "grid",
    gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
    gap: 12,
    alignItems: "end",
    height: 260,
  },
  barCol: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
    minWidth: 0,
  },
  barValue: {
    fontSize: 12,
    color: "#64748b",
  },
  barTrack: {
    width: "100%",
    height: 180,
    background: "#eef2f7",
    borderRadius: 999,
    position: "relative",
    overflow: "hidden",
    display: "flex",
    alignItems: "flex-end",
  },
  barFill: {
    width: "100%",
    background: "linear-gradient(180deg,#60a5fa,#2563eb)",
    borderRadius: 999,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 12,
    color: "#475569",
  },
  categoryList: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  categoryItem: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  categoryTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    fontSize: 14,
    color: "#334155",
  },
  progressTrack: {
    width: "100%",
    height: 12,
    borderRadius: 999,
    background: "#e5e7eb",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    background: "linear-gradient(90deg,#f59e0b,#ef4444)",
  },
  emptyText: {
    color: "#64748b",
    fontSize: 14,
  },
};