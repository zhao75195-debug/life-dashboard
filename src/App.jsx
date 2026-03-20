import { useEffect, useState } from "react";
import {
  House,
  CalendarDays,
  NotebookPen,
  Dumbbell,
  Repeat2,
  Settings,
  ChartColumn,
  Search,
  Clock3,
  Menu,
  X,
} from "lucide-react";

import Home from "./pages/Home";
import Calendar from "./pages/Calendar";
import Diary from "./pages/Diary";
import Fitness from "./pages/Fitness";
import Habits from "./pages/Habits";
import SettingsPage from "./pages/Settings";
import WeeklyReview from "./pages/WeeklyReview";
import SearchPage from "./pages/Search";
import Pomodoro from "./pages/Pomodoro";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return isMobile;
}

const NAV_ITEMS = [
  { key: "home", label: "主页", icon: House },
  { key: "calendar", label: "日历", icon: CalendarDays },
  { key: "diary", label: "日记", icon: NotebookPen },
  { key: "fitness", label: "健身", icon: Dumbbell },
  { key: "pomodoro", label: "番茄钟", icon: Clock3 },
  { key: "habits", label: "习惯", icon: Repeat2 },
  { key: "review", label: "周复盘", icon: ChartColumn },
  { key: "search", label: "搜索", icon: Search },
  { key: "settings", label: "设置", icon: Settings },
];

export default function App() {
  const isMobile = useIsMobile();
  const [activePage, setActivePage] = useState("home");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!isMobile) {
      setMobileNavOpen(false);
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = mobileNavOpen ? "hidden" : originalOverflow || "";

    return () => {
      document.body.style.overflow = originalOverflow || "";
    };
  }, [mobileNavOpen, isMobile]);

  function renderPage() {
    switch (activePage) {
      case "calendar":
        return <Calendar />;
      case "diary":
        return <Diary />;
      case "fitness":
        return <Fitness />;
      case "pomodoro":
        return <Pomodoro />;
      case "habits":
        return <Habits />;
      case "review":
        return <WeeklyReview />;
      case "search":
        return <SearchPage />;
      case "settings":
        return <SettingsPage />;
      case "home":
      default:
        return <Home />;
    }
  }

  return (
    <div
      style={{
        ...styles.app,
        ...(isMobile ? styles.appMobile : {}),
      }}
    >
      {!isMobile ? (
        <aside style={styles.sidebar}>
          <div style={styles.sidebarTop}>
            <div style={styles.logoBox}>M</div>
            <div>
              <div style={styles.sidebarTitle}>生活仪表盘</div>
              <div style={styles.sidebarSub}>mengrujiu.xyz</div>
            </div>
          </div>

          <nav style={styles.nav}>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.key;

              return (
                <button
                  key={item.key}
                  onClick={() => setActivePage(item.key)}
                  style={{
                    ...styles.navButton,
                    ...(active ? styles.navButtonActive : {}),
                  }}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>
      ) : (
        <>
          <header style={styles.mobileTopBar}>
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              style={styles.mobileMenuButton}
              aria-label="打开导航"
            >
              <Menu size={20} />
            </button>

            <div style={styles.mobileTitleWrap}>
              <div style={styles.mobileTitle}>生活仪表盘</div>
              <div style={styles.mobileSub}>mengrujiu.xyz</div>
            </div>
          </header>

          {mobileNavOpen ? (
            <div
              style={styles.mobileOverlay}
              onClick={() => setMobileNavOpen(false)}
            >
              <div
                style={styles.mobileDrawer}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={styles.mobileDrawerTop}>
                  <div style={styles.sidebarTop}>
                    <div style={styles.logoBox}>M</div>
                    <div>
                      <div style={styles.sidebarTitle}>生活仪表盘</div>
                      <div style={styles.sidebarSub}>导航菜单</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    style={styles.mobileCloseButton}
                    aria-label="关闭导航"
                  >
                    <X size={20} />
                  </button>
                </div>

                <nav style={styles.nav}>
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activePage === item.key;

                    return (
                      <button
                        key={item.key}
                        onClick={() => {
                          setActivePage(item.key);
                          setMobileNavOpen(false);
                        }}
                        style={{
                          ...styles.navButton,
                          ...(active ? styles.navButtonActive : {}),
                        }}
                      >
                        <Icon size={18} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          ) : null}
        </>
      )}

      <main
        style={{
          ...styles.main,
          ...(isMobile ? styles.mainMobile : {}),
        }}
      >
        {renderPage()}
      </main>
    </div>
  );
}

const styles = {
  app: {
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns: "260px minmax(0, 1fr)",
    background:
      "linear-gradient(180deg, rgba(248,250,252,1) 0%, rgba(241,245,249,1) 100%)",
  },

  appMobile: {
    gridTemplateColumns: "1fr",
  },

  sidebar: {
    borderRight: "1px solid #e5e7eb",
    background: "rgba(255,255,255,0.82)",
    backdropFilter: "blur(14px)",
    padding: 20,
    position: "sticky",
    top: 0,
    height: "100vh",
    overflowY: "auto",
  },

  sidebarTop: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    minWidth: 0,
  },

  logoBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    background: "#0f172a",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
    fontSize: 18,
    flexShrink: 0,
  },

  sidebarTitle: {
    fontSize: 17,
    fontWeight: 800,
    color: "#0f172a",
    lineHeight: 1.2,
  },

  sidebarSub: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748b",
    lineHeight: 1.3,
  },

  nav: {
    marginTop: 24,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },

  navButton: {
    width: "100%",
    border: "1px solid #e5e7eb",
    background: "white",
    color: "#334155",
    borderRadius: 16,
    padding: "12px 14px",
    display: "flex",
    alignItems: "center",
    gap: 10,
    fontWeight: 700,
    textAlign: "left",
  },

  navButtonActive: {
    background: "#0f172a",
    color: "white",
    border: "1px solid #0f172a",
    boxShadow: "0 10px 24px rgba(15,23,42,0.16)",
  },

  main: {
    minWidth: 0,
    width: "100%",
    padding: 24,
    overflowX: "hidden",
  },

  mainMobile: {
    width: "100%",
    padding: "76px 12px 20px",
  },

  mobileTopBar: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 80,
    height: 58,
    background: "rgba(255,255,255,0.9)",
    backdropFilter: "blur(14px)",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "0 12px",
  },

  mobileMenuButton: {
    width: 38,
    height: 38,
    border: "none",
    borderRadius: 12,
    background: "#f1f5f9",
    color: "#0f172a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  mobileTitleWrap: {
    minWidth: 0,
  },

  mobileTitle: {
    fontSize: 16,
    fontWeight: 800,
    color: "#0f172a",
    lineHeight: 1.2,
  },

  mobileSub: {
    marginTop: 2,
    fontSize: 11,
    color: "#64748b",
    lineHeight: 1.2,
  },

  mobileOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15,23,42,0.36)",
    zIndex: 100,
    display: "flex",
  },

  mobileDrawer: {
    width: "82%",
    maxWidth: 320,
    height: "100%",
    background: "rgba(255,255,255,0.98)",
    backdropFilter: "blur(14px)",
    padding: 18,
    boxShadow: "10px 0 30px rgba(15,23,42,0.16)",
    overflowY: "auto",
  },

  mobileDrawerTop: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },

  mobileCloseButton: {
    width: 38,
    height: 38,
    border: "none",
    borderRadius: 12,
    background: "#f1f5f9",
    color: "#475569",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
};