import { useEffect, useRef, useState } from "react";
import {
  Clock3,
  Plus,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const DESKTOP_STATE_KEY = "life_dashboard_floating_schedule_desktop_v2";
const DESKTOP_EXPANDED_WIDTH = 250;
const DESKTOP_COLLAPSED_WIDTH = 132;
const DESKTOP_EXPANDED_HEIGHT = 420;
const DESKTOP_COLLAPSED_HEIGHT = 56;
const EDGE_GAP = 8;
const SNAP_THRESHOLD = 120;

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return isMobile;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getPanelSize(collapsed) {
  return {
    width: collapsed ? DESKTOP_COLLAPSED_WIDTH : DESKTOP_EXPANDED_WIDTH,
    height: collapsed ? DESKTOP_COLLAPSED_HEIGHT : DESKTOP_EXPANDED_HEIGHT,
  };
}

function getDefaultDesktopState() {
  const width = DESKTOP_EXPANDED_WIDTH;
  return {
    x: Math.max(window.innerWidth - width - 16, 16),
    y: 96,
    collapsed: false,
    snappedSide: "right",
  };
}

function normalizeDesktopState(raw) {
  const fallback = getDefaultDesktopState();
  const collapsed = !!raw?.collapsed;
  const snappedSide = raw?.snappedSide === "left" ? "left" : "right";
  const { width, height } = getPanelSize(collapsed);

  const maxX = Math.max(EDGE_GAP, window.innerWidth - width - EDGE_GAP);
  const maxY = Math.max(EDGE_GAP, window.innerHeight - height - EDGE_GAP);

  let x =
    typeof raw?.x === "number"
      ? raw.x
      : snappedSide === "left"
      ? EDGE_GAP
      : maxX;

  let y =
    typeof raw?.y === "number"
      ? raw.y
      : fallback.y;

  x = clamp(x, EDGE_GAP, maxX);
  y = clamp(y, EDGE_GAP, maxY);

  return {
    x,
    y,
    collapsed,
    snappedSide,
  };
}

function getSavedDesktopState() {
  try {
    const raw = localStorage.getItem(DESKTOP_STATE_KEY);
    if (!raw) return getDefaultDesktopState();
    return normalizeDesktopState(JSON.parse(raw));
  } catch {
    return getDefaultDesktopState();
  }
}

function getSnappedX(side, collapsed) {
  const { width } = getPanelSize(collapsed);
  if (side === "left") return EDGE_GAP;
  return Math.max(EDGE_GAP, window.innerWidth - width - EDGE_GAP);
}

export default function FloatingSchedule({
  schedule,
  onToggle,
  onUpdate,
  onDelete,
  onAdd,
}) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [desktopState, setDesktopState] = useState(() => getSavedDesktopState());
  const [dragging, setDragging] = useState(false);

  const dragRef = useRef({
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  useEffect(() => {
    localStorage.setItem(DESKTOP_STATE_KEY, JSON.stringify(desktopState));
  }, [desktopState]);

  useEffect(() => {
    if (!isMobile) {
      setOpen(false);
    }
  }, [isMobile]);

  useEffect(() => {
    if (!isMobile) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = open ? "hidden" : originalOverflow || "";

    return () => {
      document.body.style.overflow = originalOverflow || "";
    };
  }, [open, isMobile]);

  useEffect(() => {
    if (isMobile) return;

    function handleResize() {
      setDesktopState((prev) => {
        const normalized = normalizeDesktopState(prev);
        const snappedX = getSnappedX(normalized.snappedSide, normalized.collapsed);

        const nearLeft = normalized.x <= EDGE_GAP + 2;
        const nearRight =
          normalized.x >=
          window.innerWidth - getPanelSize(normalized.collapsed).width - EDGE_GAP - 2;

        return {
          ...normalized,
          x: nearLeft || nearRight ? snappedX : normalized.x,
        };
      });
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMobile]);

  useEffect(() => {
    if (isMobile || !dragging) return;

    function handleMove(e) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      const { width, height } = getPanelSize(desktopState.collapsed);

      const maxX = Math.max(EDGE_GAP, window.innerWidth - width - EDGE_GAP);
      const maxY = Math.max(EDGE_GAP, window.innerHeight - height - EDGE_GAP);

      const nextX = clamp(dragRef.current.originX + dx, EDGE_GAP, maxX);
      const nextY = clamp(dragRef.current.originY + dy, EDGE_GAP, maxY);

      setDesktopState((prev) => ({
        ...prev,
        x: nextX,
        y: nextY,
      }));
    }

    function handleUp() {
      setDragging(false);

      setDesktopState((prev) => {
        const { width, height } = getPanelSize(prev.collapsed);
        const maxX = Math.max(EDGE_GAP, window.innerWidth - width - EDGE_GAP);
        const maxY = Math.max(EDGE_GAP, window.innerHeight - height - EDGE_GAP);

        const distanceToLeft = prev.x - EDGE_GAP;
        const distanceToRight = maxX - prev.x;

        let snappedSide = prev.snappedSide;
        let x = prev.x;

        if (distanceToLeft <= SNAP_THRESHOLD || distanceToRight <= SNAP_THRESHOLD) {
          if (distanceToLeft <= distanceToRight) {
            snappedSide = "left";
          } else {
            snappedSide = "right";
          }
          x = getSnappedX(snappedSide, prev.collapsed);
        }

        return {
          ...prev,
          x,
          y: clamp(prev.y, EDGE_GAP, maxY),
          snappedSide,
        };
      });
    }

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [dragging, isMobile, desktopState.collapsed]);

  function startDrag(e) {
    if (isMobile) return;

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: desktopState.x,
      originY: desktopState.y,
    };

    setDragging(true);
  }

  function toggleCollapsed() {
    setDesktopState((prev) => {
      const nextCollapsed = !prev.collapsed;
      const { height } = getPanelSize(nextCollapsed);
      const maxY = Math.max(EDGE_GAP, window.innerHeight - height - EDGE_GAP);
      const y = clamp(prev.y, EDGE_GAP, maxY);

      let x = prev.x;
      const nearLeft = prev.snappedSide === "left";
      const nearRight = prev.snappedSide === "right";

      if (nearLeft || nearRight) {
        x = getSnappedX(prev.snappedSide, nextCollapsed);
      } else {
        const { width } = getPanelSize(nextCollapsed);
        const maxX = Math.max(EDGE_GAP, window.innerWidth - width - EDGE_GAP);
        x = clamp(prev.x, EDGE_GAP, maxX);
      }

      return {
        ...prev,
        collapsed: nextCollapsed,
        x,
        y,
      };
    });
  }

  if (!isMobile) {
    const isLeft = desktopState.snappedSide === "left";
    const showEdgeGlow =
      desktopState.x <= EDGE_GAP + 2 ||
      desktopState.x >=
        window.innerWidth - getPanelSize(desktopState.collapsed).width - EDGE_GAP - 2;

    return (
      <div
        style={{
          ...styles.desktopWrap,
          left: desktopState.x,
          top: desktopState.y,
          width: desktopState.collapsed
            ? DESKTOP_COLLAPSED_WIDTH
            : DESKTOP_EXPANDED_WIDTH,
          cursor: dragging ? "grabbing" : "default",
        }}
      >
        <div
          style={{
            ...styles.card,
            ...(desktopState.collapsed ? styles.cardCollapsed : {}),
            ...(showEdgeGlow ? styles.cardSnapped : {}),
          }}
        >
          <div
            style={{
              ...styles.desktopTopBar,
              cursor: dragging ? "grabbing" : "grab",
            }}
            onMouseDown={startDrag}
          >
            <div
              style={{
                ...styles.header,
                ...(desktopState.collapsed ? styles.headerCollapsed : {}),
              }}
            >
              <div style={styles.iconWrap}>
                <Clock3 size={14} />
              </div>

              <div style={styles.headerText}>
                <div style={styles.title}>每日日程</div>
                {!desktopState.collapsed ? (
                  <div style={styles.sub}>你沣哥的大表就是好用啊我看</div>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={toggleCollapsed}
              style={styles.controlButton}
              aria-label={desktopState.collapsed ? "展开日程" : "收起日程"}
            >
              {desktopState.collapsed ? (
                <ChevronUp size={16} />
              ) : (
                <ChevronDown size={16} />
              )}
            </button>
          </div>

          {desktopState.collapsed ? (
            <div
              style={{
                ...styles.collapsedHint,
                textAlign: isLeft ? "left" : "right",
              }}
            >
              拖动可吸边
            </div>
          ) : (
            <>
              <div style={styles.list}>
                {schedule.map((item) => (
                  <ScheduleItem
                    key={item.id}
                    item={item}
                    onToggle={onToggle}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                    mobile={false}
                  />
                ))}
              </div>

              <button onClick={onAdd} style={styles.addButton}>
                <Plus size={14} />
                添加
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={styles.mobileFab}
        aria-label="打开日程面板"
      >
        <Clock3 size={18} />
        日程
      </button>

      {open ? (
        <div style={styles.mobileOverlay} onClick={() => setOpen(false)}>
          <div style={styles.mobileSheet} onClick={(e) => e.stopPropagation()}>
            <div style={styles.mobileHandle} />

            <div style={styles.mobileTopBar}>
              <Header />
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={styles.closeButton}
                aria-label="关闭日程面板"
              >
                <X size={18} />
              </button>
            </div>

            <div style={styles.mobileList}>
              {schedule.map((item) => (
                <ScheduleItem
                  key={item.id}
                  item={item}
                  onToggle={onToggle}
                  onUpdate={onUpdate}
                  onDelete={onDelete}
                  mobile
                />
              ))}
            </div>

            <button onClick={onAdd} style={styles.addButton}>
              <Plus size={14} />
              添加
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

function Header() {
  return (
    <div style={styles.header}>
      <div style={styles.iconWrap}>
        <Clock3 size={14} />
      </div>
      <div style={styles.headerText}>
        <div style={styles.title}>每日日程</div>
        <div style={styles.sub}>你沣哥的大表就是好用啊我看</div>
      </div>
    </div>
  );
}

function ScheduleItem({ item, onToggle, onUpdate, onDelete, mobile }) {
  return (
    <div
      style={{
        ...styles.item,
        ...(item.done ? styles.itemDone : {}),
        ...(mobile ? styles.itemMobile : {}),
      }}
    >
      <input
        type="checkbox"
        checked={item.done}
        onChange={() => onToggle(item.id)}
        style={styles.checkbox}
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
  );
}

const styles = {
  desktopWrap: {
    position: "fixed",
    zIndex: 40,
    pointerEvents: "auto",
    transition: "left 0.18s ease, top 0.18s ease, width 0.18s ease",
  },

  card: {
    background: "rgba(255,255,255,0.78)",
    backdropFilter: "blur(14px)",
    border: "1px solid rgba(226,232,240,0.9)",
    borderRadius: 18,
    padding: 14,
    boxShadow: "0 10px 28px rgba(15,23,42,0.10)",
    transition: "box-shadow 0.18s ease, transform 0.18s ease",
  },

  cardCollapsed: {
    paddingBottom: 10,
  },

  cardSnapped: {
    boxShadow: "0 14px 32px rgba(79,70,229,0.16)",
  },

  desktopTopBar: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
    userSelect: "none",
  },

  header: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    minWidth: 0,
    flex: 1,
  },

  headerCollapsed: {
    alignItems: "center",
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
    whiteSpace: "nowrap",
  },

  sub: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
    lineHeight: 1.2,
  },

  collapsedHint: {
    marginTop: 8,
    fontSize: 11,
    color: "#64748b",
  },

  list: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    maxHeight: "52vh",
    overflowY: "auto",
    paddingRight: 2,
    marginTop: 10,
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
    minWidth: 0,
  },

  itemMobile: {
    gridTemplateColumns: "18px 72px 1fr 30px",
    padding: "10px 12px",
  },

  itemDone: {
    background: "rgba(236,253,245,0.95)",
    border: "1px solid #a7f3d0",
  },

  checkbox: {
    margin: 0,
  },

  timeInput: {
    border: "1px solid #dbe2ea",
    borderRadius: 8,
    padding: "6px 6px",
    outline: "none",
    background: "#f8fafc",
    fontSize: 12,
    color: "#0f172a",
    width: "100%",
    minWidth: 0,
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
    flexShrink: 0,
  },

  controlButton: {
    width: 30,
    height: 30,
    border: "none",
    borderRadius: 10,
    background: "#f1f5f9",
    color: "#475569",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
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

  mobileFab: {
    position: "fixed",
    right: 16,
    bottom: 16,
    zIndex: 60,
    border: "none",
    borderRadius: 999,
    background: "#0f172a",
    color: "white",
    padding: "12px 16px",
    fontWeight: 700,
    fontSize: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    boxShadow: "0 12px 24px rgba(15,23,42,0.22)",
    cursor: "pointer",
  },

  mobileOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15,23,42,0.38)",
    zIndex: 70,
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    padding: 0,
  },

  mobileSheet: {
    width: "100%",
    maxHeight: "82vh",
    background: "rgba(255,255,255,0.96)",
    backdropFilter: "blur(16px)",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: "10px 14px 16px",
    boxShadow: "0 -10px 30px rgba(15,23,42,0.16)",
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },

  mobileHandle: {
    width: 44,
    height: 5,
    borderRadius: 999,
    background: "#cbd5e1",
    alignSelf: "center",
    marginBottom: 2,
  },

  mobileTopBar: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },

  mobileList: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    maxHeight: "58vh",
    overflowY: "auto",
    paddingRight: 2,
  },

  closeButton: {
    width: 34,
    height: 34,
    border: "none",
    borderRadius: 10,
    background: "#f1f5f9",
    color: "#475569",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
  },
};