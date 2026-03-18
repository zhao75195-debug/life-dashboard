import { useEffect, useState } from "react";
import { Clock3, Plus, Trash2 } from "lucide-react";

export default function FloatingSchedule({
  schedule,
  onToggle,
  onUpdate,
  onDelete,
  onAdd,
}) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (isMobile) return null;

  return (
    <div style={styles.wrap}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.iconWrap}>
            <Clock3 size={14} />
          </div>
          <div style={styles.headerText}>
            <div style={styles.title}>每日日程</div>
            <div style={styles.sub}>你沣哥的大表就是好用啊我看</div>
          </div>
        </div>

        <div style={styles.list}>
          {schedule.map((item) => (
            <div
              key={item.id}
              style={{
                ...styles.item,
                ...(item.done ? styles.itemDone : {}),
              }}
            >
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => onToggle(item.id)}
              />

              <input
                value={item.time}
                onChange={(e) => onUpdate(item.id, "time", e.target.value)}
                style={styles.timeInput}
              />

              <input
                value={item.task}
                onChange={(e) => onUpdate(item.id, "task", e.target.value)}
                style={styles.taskInput}
              />

              <button onClick={() => onDelete(item.id)} style={styles.iconButton}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <button onClick={onAdd} style={styles.addButton}>
          <Plus size={14} />
          添加
        </button>
      </div>
    </div>
  );
}

const styles = {
  wrap: {
    position: "fixed",
    right: 16,
    top: 96,
    width: 250,
    zIndex: 20,
    pointerEvents: "none",
  },
  card: {
    pointerEvents: "auto",
    background: "rgba(255,255,255,0.72)",
    backdropFilter: "blur(14px)",
    border: "1px solid rgba(226,232,240,0.9)",
    borderRadius: 18,
    padding: 14,
    boxShadow: "0 10px 28px rgba(15,23,42,0.10)",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  headerText: {
    minWidth: 0,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 10,
    background: "#eef2ff",
    color: "#4338ca",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  title: {
    fontSize: 15,
    fontWeight: 800,
    color: "#0f172a",
    lineHeight: 1.2,
  },
  sub: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
    lineHeight: 1.2,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    maxHeight: "52vh",
    overflowY: "auto",
    paddingRight: 2,
  },
  item: {
    display: "grid",
    gridTemplateColumns: "16px 64px 1fr 28px",
    alignItems: "center",
    gap: 8,
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: "8px 10px",
  },
  itemDone: {
    background: "rgba(236,253,245,0.95)",
    border: "1px solid #a7f3d0",
  },
  timeInput: {
    border: "1px solid #dbe2ea",
    borderRadius: 8,
    padding: "5px 6px",
    outline: "none",
    background: "#f8fafc",
    fontSize: 12,
    color: "#0f172a",
    width: "100%",
  },
  taskInput: {
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: 13,
    color: "#0f172a",
    minWidth: 0,
    width: "100%",
  },
  iconButton: {
    width: 26,
    height: 26,
    border: "none",
    borderRadius: 8,
    background: "transparent",
    color: "#64748b",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  addButton: {
    marginTop: 10,
    width: "100%",
    border: "none",
    borderRadius: 12,
    background: "#0f172a",
    color: "white",
    padding: "10px 12px",
    fontWeight: 700,
    fontSize: 13,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    cursor: "pointer",
  },
};