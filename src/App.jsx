import { useState } from "react";
import Home from "./pages/Home";
import Fitness from "./pages/Fitness";
import Calendar from "./pages/Calendar";
import Diary from "./pages/Diary";

import { LayoutDashboard, Dumbbell, CalendarDays, NotebookPen } from "lucide-react";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("home");

  const renderPage = () => {
    if (page === "home") return <Home />;
    if (page === "fitness") return <Fitness />;
    if (page === "calendar") return <Calendar />;
    if (page === "diary") return <Diary />;
    return <Home />;
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <div className="brand-logo">L</div>
          <div>
            <div className="brand-title">Life Dashboard</div>
            <div className="brand-sub">你的生活管理与成长系统</div>
          </div>
        </div>

        <nav className="nav-tabs">
          <button
            className={page === "home" ? "nav-tab active" : "nav-tab"}
            onClick={() => setPage("home")}
          >
            <LayoutDashboard size={16} />
            仪表盘
          </button>

          <button
            className={page === "fitness" ? "nav-tab active" : "nav-tab"}
            onClick={() => setPage("fitness")}
          >
            <Dumbbell size={16} />
            健身
          </button>

          <button
            className={page === "calendar" ? "nav-tab active" : "nav-tab"}
            onClick={() => setPage("calendar")}
          >
            <CalendarDays size={16} />
            日历
          </button>

          <button
            className={page === "diary" ? "nav-tab active" : "nav-tab"}
            onClick={() => setPage("diary")}
          >
            <NotebookPen size={16} />
            日记
          </button>
        </nav>
      </header>

      <main className="page-container">{renderPage()}</main>
    </div>
  );
}