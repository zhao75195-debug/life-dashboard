import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const STORAGE_KEY = "life_dashboard_calendar_v2";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return isMobile;
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function toLocalDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function getMonthMatrix(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const startOffset = firstDay === 0 ? 6 : firstDay - 1;

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(year, month, d));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const rows = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }
  return rows;
}

const defaultCalendarData = {
  tab: "events",
  selectedDate: toLocalDateKey(new Date()),
  events: [
    {
      id: crypto.randomUUID(),
      date: "2026-03-24",
      title: "新东方宣讲会",
      startTime: "14:30",
      endTime: "",
      note: "下午两点半",
    },
    {
      id: crypto.randomUUID(),
      date: "2026-03-24",
      title: "密码学课程",
      startTime: "16:00",
      endTime: "18:00",
      note: "下午4-6",
    },
  ],
  calendarView: (() => {
    const d = new Date();
    return {
      year: d.getFullYear(),
      month: d.getMonth(),
    };
  })(),
};

function normalizeCalendarData(parsed) {
  const base = parsed && typeof parsed === "object" ? parsed : {};
  const events = Array.isArray(base.events) ? base.events : defaultCalendarData.events;

  return {
    tab: base.tab === "month" ? "month" : "events",
    selectedDate: typeof base.selectedDate === "string" ? base.selectedDate : defaultCalendarData.selectedDate,
    events: events.map((e) => ({
      id: e.id || crypto.randomUUID(),
      date: e.date || defaultCalendarData.selectedDate,
      title: e.title || "新的时间节点",
      startTime: e.startTime || "",
      endTime: e.endTime || "",
      note: e.note || "",
    })),
    calendarView:
      base.calendarView &&
      typeof base.calendarView.year === "number" &&
      typeof base.calendarView.month === "number"
        ? base.calendarView
        : defaultCalendarData.calendarView,
  };
}

function getSavedCalendarData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultCalendarData;

  try {
    return normalizeCalendarData(JSON.parse(raw));
  } catch {
    return defaultCalendarData;
  }
}

function formatEventTime(event) {
  if (event.startTime && event.endTime) return `${event.startTime}-${event.endTime}`;
  if (event.startTime) return event.startTime;
  return "全天";
}

export default function Calendar() {
  const [data, setData] = useState(getSavedCalendarData);
  const isMobile = useIsMobile();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const { tab, selectedDate, events, calendarView } = data;

  const selectedDateEvents = useMemo(() => {
    return events
      .filter((e) => e.date === selectedDate)
      .sort((a, b) => {
        const ta = a.startTime || "99:99";
        const tb = b.startTime || "99:99";
        return ta.localeCompare(tb);
      });
  }, [events, selectedDate]);

  const monthRows = useMemo(() => {
    return getMonthMatrix(calendarView.year, calendarView.month);
  }, [calendarView]);

  const eventsByDate = useMemo(() => {
    const map = {};
    for (const event of events) {
      if (!map[event.date]) map[event.date] = [];
      map[event.date].push(event);
    }
    Object.keys(map).forEach((key) => {
      map[key].sort((a, b) => {
        const ta = a.startTime || "99:99";
        const tb = b.startTime || "99:99";
        return ta.localeCompare(tb);
      });
    });
    return map;
  }, [events]);

  function setTab(tabName) {
    setData((prev) => ({ ...prev, tab: tabName }));
  }

  function setSelectedDate(date) {
    setData((prev) => ({ ...prev, selectedDate: date }));
  }

  function addEvent() {
    const newEvent = {
      id: crypto.randomUUID(),
      date: selectedDate,
      title: "新的时间节点",
      startTime: "",
      endTime: "",
      note: "",
    };
    setData((prev) => ({
      ...prev,
      events: [newEvent, ...prev.events],
      tab: "events",
    }));
  }

  function updateEvent(id, field, value) {
    setData((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === id ? { ...e, [field]: value } : e
      ),
    }));
  }

  function deleteEvent(id) {
    setData((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== id),
    }));
  }

  function shiftMonth(delta) {
    setData((prev) => {
      const d = new Date(prev.calendarView.year, prev.calendarView.month + delta, 1);
      return {
        ...prev,
        calendarView: {
          year: d.getFullYear(),
          month: d.getMonth(),
        },
      };
    });
  }

  return (
    <div style={styles.page}>
      <div style={styles.headerCard}>
        <div
          style={{
            ...styles.headerTop,
            ...(isMobile ? styles.headerTopMobile : {}),
          }}
        >
          <div style={styles.headerInfo}>
            <div style={styles.iconWrap}>
              <CalendarDays size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ ...styles.title, ...(isMobile ? styles.titleMobile : {}) }}>
                日历 / 时间节点
              </div>
              <div style={styles.sub}>按日期查看，支持具体开始时间与结束时间</div>
            </div>
          </div>
        </div>

        <div style={styles.tabsRow}>
          <button
            onClick={() => setTab("events")}
            style={{
              ...styles.tabButton,
              ...(tab === "events" ? styles.tabButtonActive : {}),
              ...(isMobile ? styles.tabButtonMobile : {}),
            }}
          >
            事件编辑
          </button>

          <button
            onClick={() => setTab("month")}
            style={{
              ...styles.tabButton,
              ...(tab === "month" ? styles.tabButtonActive : {}),
              ...(isMobile ? styles.tabButtonMobile : {}),
            }}
          >
            月历视图
          </button>
        </div>
      </div>

      {tab === "events" ? (
        <div
          style={{
            ...styles.eventsGrid,
            ...(isMobile ? styles.eventsGridMobile : {}),
          }}
        >
          <div style={styles.card}>
            <div style={styles.label}>查询 / 创建日期</div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={styles.input}
            />

            <button style={styles.addButton} onClick={addEvent}>
              <Plus size={16} />
              在该日期创建事件
            </button>

            <div style={styles.tip}>当前日期事件数：{selectedDateEvents.length}</div>
          </div>

          <div style={styles.stack}>
            {(selectedDateEvents.length ? selectedDateEvents : events).map((event) => (
              <div key={event.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <input
                    value={event.title}
                    onChange={(e) => updateEvent(event.id, "title", e.target.value)}
                    style={{
                      ...styles.cardTitleInput,
                      ...(isMobile ? styles.cardTitleInputMobile : {}),
                    }}
                  />
                  <button
                    onClick={() => deleteEvent(event.id)}
                    style={styles.iconButton}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div
                  style={{
                    ...styles.metaRow,
                    ...(isMobile ? styles.metaRowMobile : {}),
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={styles.label}>日期</div>
                    <input
                      type="date"
                      value={event.date}
                      onChange={(e) => updateEvent(event.id, "date", e.target.value)}
                      style={styles.input}
                    />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={styles.label}>开始时间</div>
                    <input
                      type="time"
                      value={event.startTime}
                      onChange={(e) => updateEvent(event.id, "startTime", e.target.value)}
                      style={styles.input}
                    />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={styles.label}>结束时间</div>
                    <input
                      type="time"
                      value={event.endTime}
                      onChange={(e) => updateEvent(event.id, "endTime", e.target.value)}
                      style={styles.input}
                    />
                  </div>
                </div>

                <div style={{ marginTop: 12 }}>
                  <div style={styles.label}>备注</div>
                  <input
                    value={event.note}
                    onChange={(e) => updateEvent(event.id, "note", e.target.value)}
                    style={styles.input}
                    placeholder="比如：下午两点半 / 下午4-6 / 地点说明"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "month" ? (
        <div style={styles.card}>
          <div style={styles.calendarHeader}>
            <button onClick={() => shiftMonth(-1)} style={styles.iconButton}>
              <ChevronLeft size={18} />
            </button>

            <div
              style={{
                ...styles.calendarTitle,
                ...(isMobile ? styles.calendarTitleMobile : {}),
              }}
            >
              {calendarView.year} 年 {calendarView.month + 1} 月
            </div>

            <button onClick={() => shiftMonth(1)} style={styles.iconButton}>
              <ChevronRight size={18} />
            </button>
          </div>

          <div style={styles.calendarGridHead}>
            {["一", "二", "三", "四", "五", "六", "日"].map((d) => (
              <div
                key={d}
                style={{
                  ...styles.calendarHeadCell,
                  ...(isMobile ? styles.calendarHeadCellMobile : {}),
                }}
              >
                {d}
              </div>
            ))}
          </div>

          {monthRows.map((row, idx) => (
            <div key={idx} style={styles.calendarGridBody}>
              {row.map((cell, i) => {
                const dateStr = cell ? toLocalDateKey(cell) : "";
                const dayEvents = cell ? eventsByDate[dateStr] || [] : [];
                const isSelected = dateStr === selectedDate;

                return (
                  <div
                    key={i}
                    style={{
                      ...styles.calendarCell,
                      ...(isMobile ? styles.calendarCellMobile : {}),
                      ...(cell ? {} : styles.calendarCellEmpty),
                      ...(isSelected ? styles.calendarCellSelected : {}),
                    }}
                    onClick={() => {
                      if (cell) {
                        setSelectedDate(dateStr);
                        setTab("events");
                      }
                    }}
                  >
                    {cell ? (
                      <>
                        <div
                          style={{
                            ...styles.calendarDayNum,
                            ...(isMobile ? styles.calendarDayNumMobile : {}),
                          }}
                        >
                          {cell.getDate()}
                        </div>

                        <div style={styles.cellEvents}>
                          {dayEvents.slice(0, 2).map((event) => (
                            <div key={event.id} style={styles.cellEventItem}>
                              <span style={styles.cellEventTime}>
                                {event.startTime || "全天"}
                              </span>
                              <span style={styles.cellEventTitle}>{event.title}</span>
                            </div>
                          ))}

                          {dayEvents.length > 2 ? (
                            <div style={styles.moreText}>+{dayEvents.length - 2} 条</div>
                          ) : null}
                        </div>
                      </>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}

          <div style={{ marginTop: 16 }}>
            <div style={styles.tip}>当前选中日期：{selectedDate}</div>

            <div style={styles.stack}>
              {selectedDateEvents.length ? (
                selectedDateEvents.map((e) => (
                  <div
                    key={e.id}
                    style={{
                      ...styles.eventMini,
                      ...(isMobile ? styles.eventMiniMobile : {}),
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={styles.eventMiniTitle}>{e.title}</div>
                      <div style={styles.eventMiniSub}>{formatEventTime(e)}</div>
                    </div>
                    <strong style={styles.eventMiniNote}>{e.note || "无备注"}</strong>
                  </div>
                ))
              ) : (
                <div style={styles.tip}>该日期暂无事件。</div>
              )}
            </div>
          </div>
        </div>
      ) : null}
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
    minWidth: 0,
  },

  headerTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 16,
  },

  headerTopMobile: {
    alignItems: "flex-start",
  },

  headerInfo: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    minWidth: 0,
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
    lineHeight: 1.2,
  },

  titleMobile: {
    fontSize: 20,
  },

  sub: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
    lineHeight: 1.4,
  },

  tabsRow: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
  },

  tabButton: {
    border: "1px solid #cbd5e1",
    background: "white",
    color: "#334155",
    borderRadius: 14,
    padding: "10px 16px",
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontWeight: 700,
    cursor: "pointer",
  },

  tabButtonActive: {
    background: "#0f172a",
    color: "white",
    border: "1px solid #0f172a",
  },

  tabButtonMobile: {
    flex: 1,
    justifyContent: "center",
    minWidth: 0,
  },

  eventsGrid: {
    display: "grid",
    gridTemplateColumns: "280px minmax(0, 1fr)",
    gap: 16,
    minWidth: 0,
  },

  eventsGridMobile: {
    gridTemplateColumns: "1fr",
  },

  stack: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
    minWidth: 0,
  },

  card: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    padding: 18,
    boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
    minWidth: 0,
    overflow: "hidden",
  },

  cardTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
    minWidth: 0,
  },

  cardTitleInput: {
    width: "100%",
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: 20,
    fontWeight: 800,
    color: "#0f172a",
    minWidth: 0,
  },

  cardTitleInputMobile: {
    fontSize: 18,
  },

  label: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 6,
  },

  input: {
    width: "100%",
    border: "1px solid #dbe2ea",
    borderRadius: 12,
    padding: "10px 12px",
    fontSize: 14,
    outline: "none",
    background: "white",
    minWidth: 0,
  },

  addButton: {
    marginTop: 14,
    width: "100%",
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
    cursor: "pointer",
  },

  tip: {
    marginTop: 12,
    fontSize: 13,
    color: "#64748b",
    lineHeight: 1.5,
    wordBreak: "break-word",
  },

  metaRow: {
    display: "flex",
    gap: 12,
    minWidth: 0,
  },

  metaRowMobile: {
    flexDirection: "column",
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

  calendarHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },

  calendarTitle: {
    fontSize: 18,
    fontWeight: 800,
    color: "#0f172a",
    textAlign: "center",
  },

  calendarTitleMobile: {
    fontSize: 16,
  },

  calendarGridHead: {
    display: "grid",
    gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
    gap: 8,
    marginBottom: 8,
  },

  calendarHeadCell: {
    textAlign: "center",
    fontSize: 13,
    color: "#64748b",
    fontWeight: 700,
    minWidth: 0,
  },

  calendarHeadCellMobile: {
    fontSize: 12,
  },

  calendarGridBody: {
    display: "grid",
    gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
    gap: 8,
    marginBottom: 8,
  },

  calendarCell: {
    minHeight: 110,
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    background: "white",
    padding: 8,
    cursor: "pointer",
    position: "relative",
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
  },

  calendarCellMobile: {
    minHeight: 78,
    padding: 6,
    borderRadius: 12,
  },

  calendarCellEmpty: {
    background: "#f8fafc",
    cursor: "default",
  },

  calendarCellSelected: {
    border: "1px solid #4f46e5",
    boxShadow: "0 0 0 2px rgba(79,70,229,0.12)",
  },

  calendarDayNum: {
    fontSize: 14,
    fontWeight: 700,
    color: "#0f172a",
    marginBottom: 6,
  },

  calendarDayNumMobile: {
    fontSize: 13,
    marginBottom: 4,
  },

  cellEvents: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    minWidth: 0,
  },

  cellEventItem: {
    display: "flex",
    gap: 4,
    alignItems: "center",
    minWidth: 0,
    fontSize: 11,
    background: "#eef2ff",
    color: "#3730a3",
    borderRadius: 8,
    padding: "3px 5px",
  },

  cellEventTime: {
    flexShrink: 0,
    fontWeight: 700,
  },

  cellEventTitle: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  moreText: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },

  eventMini: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: "12px 14px",
    fontSize: 14,
    gap: 12,
    minWidth: 0,
  },

  eventMiniMobile: {
    flexDirection: "column",
    alignItems: "flex-start",
  },

  eventMiniTitle: {
    fontWeight: 700,
    color: "#0f172a",
    wordBreak: "break-word",
  },

  eventMiniSub: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748b",
  },

  eventMiniNote: {
    color: "#0f172a",
    wordBreak: "break-word",
  },
};