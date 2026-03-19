import { useRef } from "react";
import { Download, Upload, Trash2, Settings as SettingsIcon } from "lucide-react";

const STORAGE_KEYS = [
  "life_dashboard_home_v1",
  "life_dashboard_calendar_v1",
  "life_dashboard_diary_v1",
  "life_dashboard_fitness_v1",
  "life_dashboard_habits_v1",
  "life_dashboard_floating_schedule_desktop_v2",
  "life_dashboard_floating_schedule_desktop_v1",
];

export default function SettingsPage() {
  const fileInputRef = useRef(null);

  function handleExport() {
    try {
      const payload = {};

      STORAGE_KEYS.forEach((key) => {
        payload[key] = localStorage.getItem(key);
      });

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `life-dashboard-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      alert("导出成功。");
    } catch (error) {
      console.error(error);
      alert("导出失败。");
    }
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleImportFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);

        STORAGE_KEYS.forEach((key) => {
          if (parsed[key] !== undefined && parsed[key] !== null) {
            localStorage.setItem(key, parsed[key]);
          }
        });

        alert("导入成功，页面将刷新。");
        window.location.reload();
      } catch (error) {
        console.error(error);
        alert("导入失败，备份文件格式不正确。");
      }
    };

    reader.onerror = () => {
      alert("读取文件失败。");
    };

    reader.readAsText(file);
    event.target.value = "";
  }

  function handleClearAll() {
    const ok = window.confirm("确定清空当前站点的全部本地数据吗？这个操作不能撤回。");
    if (!ok) return;

    STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    alert("已清空，页面将刷新。");
    window.location.reload();
  }

  return (
    <div style={styles.page}>
      <div style={styles.headerCard}>
        <div style={styles.headerTop}>
          <div style={styles.iconWrap}>
            <SettingsIcon size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={styles.title}>数据管理 / 设置</div>
            <div style={styles.sub}>先把数据保住</div>
          </div>
        </div>
      </div>

      <div style={styles.grid}>
        <div style={styles.card}>
          <div style={styles.cardTitle}>导出备份</div>
          <div style={styles.cardText}>
            把当前站点的本地数据导出成 JSON 文件，方便备份和迁移。
          </div>
          <button onClick={handleExport} style={styles.primaryButton}>
            <Download size={16} />
            导出全部数据
          </button>
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>导入备份</div>
          <div style={styles.cardText}>
            选择之前导出的 JSON 备份文件，把数据恢复回来。
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            style={{ display: "none" }}
          />

          <button onClick={handleImportClick} style={styles.primaryButton}>
            <Upload size={16} />
            导入备份文件
          </button>
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>清空本地数据</div>
          <div style={styles.cardText}>
            会删除首页、日历、日记、健身、习惯和悬浮窗相关的本地数据。
          </div>
          <button onClick={handleClearAll} style={styles.dangerButton}>
            <Trash2 size={16} />
            清空全部数据
          </button>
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
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: 16,
  },

  card: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 20,
    padding: 18,
    boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
    minWidth: 0,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: 800,
    color: "#0f172a",
  },

  cardText: {
    marginTop: 10,
    fontSize: 14,
    color: "#475569",
    lineHeight: 1.7,
    minHeight: 72,
  },

  primaryButton: {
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
  },

  dangerButton: {
    marginTop: 14,
    width: "100%",
    border: "none",
    borderRadius: 14,
    background: "#dc2626",
    color: "white",
    padding: "12px 14px",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
};