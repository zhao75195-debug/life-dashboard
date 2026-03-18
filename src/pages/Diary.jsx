import { useEffect, useMemo, useState } from "react";
import { NotebookPen, Plus, Trash2 } from "lucide-react";

const STORAGE_KEY = "life_dashboard_diary_v1";

const defaultDiaryData = {
  entries: [
    {
      id: crypto.randomUUID(),
      title: "今天开始实习",
      date: new Date().toISOString().slice(0, 10),
      tags: "实习,开始",
      content:
        "今天正式开始新的阶段。整体节奏还算平稳，晚上也完成了训练。接下来要尽快让任务系统稳定下来。",
    },
  ],
  selectedId: null,
};

function getSavedDiaryData() {
  const raw = localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return {
      ...defaultDiaryData,
      selectedId: defaultDiaryData.entries[0]?.id || null,
    };
  }

  try {
    const parsed = JSON.parse(raw);

    if (!parsed.entries?.length) {
      return {
        ...defaultDiaryData,
        selectedId: defaultDiaryData.entries[0]?.id || null,
      };
    }

    if (!parsed.selectedId) {
      parsed.selectedId = parsed.entries[0]?.id || null;
    }

    return parsed;
  } catch {
    return {
      ...defaultDiaryData,
      selectedId: defaultDiaryData.entries[0]?.id || null,
    };
  }
}

export default function Diary() {
  const [data, setData] = useState(getSavedDiaryData);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const { entries, selectedId } = data;

  const selectedEntry = useMemo(() => {
    return entries.find((entry) => entry.id === selectedId) || null;
  }, [entries, selectedId]);

  function addEntry() {
    const newEntry = {
      id: crypto.randomUUID(),
      title: "新的日记",
      date: new Date().toISOString().slice(0, 10),
      tags: "",
      content: "",
    };

    setData((prev) => ({
      ...prev,
      entries: [newEntry, ...prev.entries],
      selectedId: newEntry.id,
    }));
  }

  function deleteEntry(id) {
    setData((prev) => {
      const nextEntries = prev.entries.filter((entry) => entry.id !== id);

      return {
        ...prev,
        entries: nextEntries,
        selectedId:
          prev.selectedId === id ? nextEntries[0]?.id || null : prev.selectedId,
      };
    });
  }

  function updateEntry(id, field, value) {
    setData((prev) => ({
      ...prev,
      entries: prev.entries.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      ),
    }));
  }

  function selectEntry(id) {
    setData((prev) => ({
      ...prev,
      selectedId: id,
    }));
  }

  return (
    <div style={styles.page}>
      <div style={styles.headerCard}>
        <div style={styles.headerTop}>
          <div style={styles.iconWrap}>
            <NotebookPen size={18} />
          </div>
          <div>
            <div style={styles.title}>日记 / 记录</div>
            <div style={styles.sub}>像 Notion 一样留痕，但更轻量</div>
          </div>
        </div>
      </div>

      <div style={styles.layout}>
        <div style={styles.sidebar}>
          <button style={styles.addButton} onClick={addEntry}>
            <Plus size={16} />
            新建日记
          </button>

          <div style={styles.entryList}>
            {entries.map((entry) => (
              <div
                key={entry.id}
                onClick={() => selectEntry(entry.id)}
                style={{
                  ...styles.entryItem,
                  ...(selectedId === entry.id ? styles.entryItemActive : {}),
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={styles.entryTitle}>
                    {entry.title || "未命名日记"}
                  </div>
                  <div style={styles.entryDate}>{entry.date}</div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteEntry(entry.id);
                  }}
                  style={styles.iconButton}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.editorCard}>
          {selectedEntry ? (
            <>
              <input
                value={selectedEntry.title}
                onChange={(e) =>
                  updateEntry(selectedEntry.id, "title", e.target.value)
                }
                style={styles.editorTitle}
              />

              <div style={styles.metaRow}>
                <div style={{ flex: 1 }}>
                  <div style={styles.label}>日期</div>
                  <input
                    type="date"
                    value={selectedEntry.date}
                    onChange={(e) =>
                      updateEntry(selectedEntry.id, "date", e.target.value)
                    }
                    style={styles.input}
                  />
                </div>

                <div style={{ flex: 2 }}>
                  <div style={styles.label}>标签</div>
                  <input
                    value={selectedEntry.tags}
                    onChange={(e) =>
                      updateEntry(selectedEntry.id, "tags", e.target.value)
                    }
                    style={styles.input}
                    placeholder="比如：实习,论文,健身"
                  />
                </div>
              </div>

              <textarea
                value={selectedEntry.content}
                onChange={(e) =>
                  updateEntry(selectedEntry.id, "content", e.target.value)
                }
                style={styles.contentInput}
                placeholder="写下今天发生的事、你的状态、你的思考……"
              />
            </>
          ) : (
            <div style={styles.emptyText}>先创建一篇日记吧。</div>
          )}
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
  layout: {
    display: "grid",
    gridTemplateColumns: "300px 1fr",
    gap: 18,
  },
  sidebar: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  addButton: {
    width: "100%",
    border: "none",
    borderRadius: 16,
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
  entryList: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    maxHeight: "70vh",
    overflowY: "auto",
  },
  entryItem: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 12,
    cursor: "pointer",
  },
  entryItemActive: {
    background: "#eef2ff",
    border: "1px solid #c7d2fe",
  },
  entryTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: "#0f172a",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  entryDate: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748b",
  },
  editorCard: {
    background: "rgba(255,255,255,0.92)",
    border: "1px solid #e5e7eb",
    borderRadius: 24,
    padding: 20,
    boxShadow: "0 10px 28px rgba(15,23,42,0.05)",
    minHeight: 560,
  },
  editorTitle: {
    width: "100%",
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: 30,
    fontWeight: 800,
    color: "#0f172a",
  },
  metaRow: {
    marginTop: 18,
    display: "flex",
    gap: 12,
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
  },
  contentInput: {
    width: "100%",
    minHeight: 380,
    marginTop: 18,
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 14,
    outline: "none",
    background: "white",
    resize: "vertical",
    fontSize: 15,
    lineHeight: 1.7,
    color: "#1e293b",
  },
  emptyText: {
    color: "#64748b",
    fontSize: 15,
    paddingTop: 12,
  },
  iconButton: {
    width: 32,
    height: 32,
    border: "none",
    borderRadius: 10,
    background: "transparent",
    color: "#64748b",
    cursor: "pointer",
    flexShrink: 0,
  },
};