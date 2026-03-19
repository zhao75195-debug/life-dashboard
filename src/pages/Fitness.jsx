import { useEffect, useMemo, useState } from "react";
import { Dumbbell, Utensils, Flame, Plus, Trash2 } from "lucide-react";

const STORAGE_KEY = "life_dashboard_fitness_v1";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return isMobile;
}

const FOOD_DB = {
  鸡胸肉: 165,
  鸡蛋: 70,
  米饭: 116,
  面包: 265,
  牛奶: 54,
  香蕉: 89,
  苹果: 52,
  牛肉: 250,
  燕麦: 389,
  土豆: 77,
  西蓝花: 34,
  酸奶: 72,
  花生酱: 588,
  红薯: 86,
  可乐: 42,
};

const defaultFitnessData = {
  tab: "plan",
  plans: [
    {
      id: crypto.randomUUID(),
      day: "胸肩三头",
      items: [
        { id: crypto.randomUUID(), name: "平板卧推", weight: "60kg", sets: "4x8" },
        { id: crypto.randomUUID(), name: "哑铃肩推", weight: "16kg", sets: "4x10" },
      ],
    },
    {
      id: crypto.randomUUID(),
      day: "背二头",
      items: [
        { id: crypto.randomUUID(), name: "高位下拉", weight: "55kg", sets: "4x10" },
        { id: crypto.randomUUID(), name: "杠铃弯举", weight: "25kg", sets: "4x10" },
      ],
    },
  ],
  meals: [
    { id: crypto.randomUUID(), meal: "早餐", content: "鸡蛋2个 + 牛奶 + 面包" },
    { id: crypto.randomUUID(), meal: "午餐", content: "米饭 + 鸡胸肉 + 蔬菜" },
    { id: crypto.randomUUID(), meal: "晚餐", content: "牛肉 / 鸡胸肉 + 红薯" },
  ],
  foodQuery: {
    keyword: "鸡胸肉",
    grams: "100",
  },
};

function getSavedFitnessData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultFitnessData;
  try {
    return JSON.parse(raw);
  } catch {
    return defaultFitnessData;
  }
}

export default function Fitness() {
  const [data, setData] = useState(getSavedFitnessData);
  const isMobile = useIsMobile();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const { tab, plans, meals, foodQuery } = data;

  const foodCal = useMemo(() => {
    const k = foodQuery.keyword.trim();
    const grams = Number(foodQuery.grams || 0);
    const base = FOOD_DB[k];
    if (!base || !grams) return null;
    return Math.round((base * grams) / 100);
  }, [foodQuery]);

  function setTab(tabName) {
    setData((prev) => ({ ...prev, tab: tabName }));
  }

  function addWorkoutDay() {
    setData((prev) => ({
      ...prev,
      plans: [
        ...prev.plans,
        {
          id: crypto.randomUUID(),
          day: "新训练日",
          items: [],
        },
      ],
    }));
  }

  function updateWorkoutDay(dayId, field, value) {
    setData((prev) => ({
      ...prev,
      plans: prev.plans.map((p) =>
        p.id === dayId ? { ...p, [field]: value } : p
      ),
    }));
  }

  function deleteWorkoutDay(dayId) {
    setData((prev) => ({
      ...prev,
      plans: prev.plans.filter((p) => p.id !== dayId),
    }));
  }

  function addWorkoutItem(dayId) {
    setData((prev) => ({
      ...prev,
      plans: prev.plans.map((p) =>
        p.id === dayId
          ? {
              ...p,
              items: [
                ...p.items,
                {
                  id: crypto.randomUUID(),
                  name: "新动作",
                  weight: "",
                  sets: "",
                },
              ],
            }
          : p
      ),
    }));
  }

  function updateWorkoutItem(dayId, itemId, field, value) {
    setData((prev) => ({
      ...prev,
      plans: prev.plans.map((p) =>
        p.id === dayId
          ? {
              ...p,
              items: p.items.map((i) =>
                i.id === itemId ? { ...i, [field]: value } : i
              ),
            }
          : p
      ),
    }));
  }

  function deleteWorkoutItem(dayId, itemId) {
    setData((prev) => ({
      ...prev,
      plans: prev.plans.map((p) =>
        p.id === dayId
          ? { ...p, items: p.items.filter((i) => i.id !== itemId) }
          : p
      ),
    }));
  }

  function addMeal() {
    setData((prev) => ({
      ...prev,
      meals: [
        ...prev.meals,
        { id: crypto.randomUUID(), meal: "加餐", content: "新的食谱安排" },
      ],
    }));
  }

  function updateMeal(id, field, value) {
    setData((prev) => ({
      ...prev,
      meals: prev.meals.map((m) => (m.id === id ? { ...m, [field]: value } : m)),
    }));
  }

  function deleteMeal(id) {
    setData((prev) => ({
      ...prev,
      meals: prev.meals.filter((m) => m.id !== id),
    }));
  }

  function updateFoodQuery(field, value) {
    setData((prev) => ({
      ...prev,
      foodQuery: {
        ...prev.foodQuery,
        [field]: value,
      },
    }));
  }

  return (
    <div style={styles.page}>
      <div style={styles.headerCard}>
        <div style={styles.headerTop}>
          <div style={styles.iconWrap}>
            <Dumbbell size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ ...styles.title, ...(isMobile ? styles.titleMobile : {}) }}>
              健身管理器
            </div>
            <div style={styles.sub}>训练计划、食谱安排、热量查询都放在这里</div>
          </div>
        </div>

        <div style={styles.tabsRow}>
          <button
            onClick={() => setTab("plan")}
            style={{
              ...styles.tabButton,
              ...(tab === "plan" ? styles.tabButtonActive : {}),
              ...(isMobile ? styles.tabButtonMobile : {}),
            }}
          >
            <Dumbbell size={16} />
            训练计划
          </button>

          <button
            onClick={() => setTab("meal")}
            style={{
              ...styles.tabButton,
              ...(tab === "meal" ? styles.tabButtonActive : {}),
              ...(isMobile ? styles.tabButtonMobile : {}),
            }}
          >
            <Utensils size={16} />
            食谱安排
          </button>

          <button
            onClick={() => setTab("food")}
            style={{
              ...styles.tabButton,
              ...(tab === "food" ? styles.tabButtonActive : {}),
              ...(isMobile ? styles.tabButtonMobile : {}),
            }}
          >
            <Flame size={16} />
            热量查询
          </button>
        </div>
      </div>

      {tab === "plan" ? (
        <div style={styles.section}>
          <button
            style={{
              ...styles.addButtonInline,
              ...(isMobile ? styles.addButtonInlineMobile : {}),
            }}
            onClick={addWorkoutDay}
          >
            <Plus size={16} />
            新增训练日
          </button>

          <div style={styles.stack}>
            {plans.map((day) => (
              <div key={day.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <input
                    value={day.day}
                    onChange={(e) => updateWorkoutDay(day.id, "day", e.target.value)}
                    style={{
                      ...styles.cardTitleInput,
                      ...(isMobile ? styles.cardTitleInputMobile : {}),
                    }}
                  />
                  <button
                    onClick={() => deleteWorkoutDay(day.id)}
                    style={styles.iconButton}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div style={styles.stack}>
                  {day.items.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        ...styles.workoutRow,
                        ...(isMobile ? styles.workoutRowMobile : {}),
                      }}
                    >
                      <input
                        value={item.name}
                        onChange={(e) =>
                          updateWorkoutItem(day.id, item.id, "name", e.target.value)
                        }
                        style={styles.input}
                        placeholder="项目"
                      />
                      <input
                        value={item.weight}
                        onChange={(e) =>
                          updateWorkoutItem(day.id, item.id, "weight", e.target.value)
                        }
                        style={styles.input}
                        placeholder="重量"
                      />
                      <input
                        value={item.sets}
                        onChange={(e) =>
                          updateWorkoutItem(day.id, item.id, "sets", e.target.value)
                        }
                        style={styles.input}
                        placeholder="组数x次数"
                      />
                      <button
                        onClick={() => deleteWorkoutItem(day.id, item.id)}
                        style={styles.iconButton}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  style={styles.secondaryButton}
                  onClick={() => addWorkoutItem(day.id)}
                >
                  添加动作
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "meal" ? (
        <div style={styles.section}>
          <button
            style={{
              ...styles.addButtonInline,
              ...(isMobile ? styles.addButtonInlineMobile : {}),
            }}
            onClick={addMeal}
          >
            <Plus size={16} />
            新增餐次
          </button>

          <div style={styles.stack}>
            {meals.map((meal) => (
              <div key={meal.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <input
                    value={meal.meal}
                    onChange={(e) => updateMeal(meal.id, "meal", e.target.value)}
                    style={{
                      ...styles.cardTitleInput,
                      ...(isMobile ? styles.cardTitleInputMobile : {}),
                    }}
                  />
                  <button
                    onClick={() => deleteMeal(meal.id)}
                    style={styles.iconButton}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <textarea
                  value={meal.content}
                  onChange={(e) => updateMeal(meal.id, "content", e.target.value)}
                  style={styles.textarea}
                  placeholder="写你的饮食安排"
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "food" ? (
        <div
          style={{
            ...styles.foodGrid,
            ...(isMobile ? styles.foodGridMobile : {}),
          }}
        >
          <div style={styles.card}>
            <div style={styles.label}>常见食物名</div>
            <input
              value={foodQuery.keyword}
              onChange={(e) => updateFoodQuery("keyword", e.target.value)}
              style={styles.input}
              list="food-list"
              placeholder="如 鸡胸肉 / 米饭 / 鸡蛋"
            />

            <datalist id="food-list">
              {Object.keys(FOOD_DB).map((k) => (
                <option key={k} value={k} />
              ))}
            </datalist>

            <div style={{ ...styles.label, marginTop: 14 }}>克数</div>
            <input
              value={foodQuery.grams}
              onChange={(e) => updateFoodQuery("grams", e.target.value)}
              style={styles.input}
              placeholder="输入克数"
            />

            <div style={styles.resultBox}>
              {foodCal !== null ? (
                <>
                  <div style={styles.resultLabel}>估算热量</div>
                  <div
                    style={{
                      ...styles.resultValue,
                      ...(isMobile ? styles.resultValueMobile : {}),
                    }}
                  >
                    {foodCal} kcal
                  </div>
                  <div style={styles.resultSub}>
                    按 {foodQuery.grams}g {foodQuery.keyword} 估算
                  </div>
                </>
              ) : (
                <div style={styles.resultSub}>输入常见食物和克数后会显示估算热量。</div>
              )}
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.smallTitle}>内置食物库（每100g）</div>
            <div style={styles.stack}>
              {Object.entries(FOOD_DB).map(([k, v]) => (
                <div key={k} style={styles.foodItem}>
                  <span style={styles.foodName}>{k}</span>
                  <strong style={styles.foodCal}>{v} kcal</strong>
                </div>
              ))}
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
    gap: 12,
    marginBottom: 16,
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

  section: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    minWidth: 0,
  },

  addButtonInline: {
    alignSelf: "flex-start",
    border: "none",
    borderRadius: 14,
    background: "#0f172a",
    color: "white",
    padding: "10px 16px",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    gap: 8,
    cursor: "pointer",
  },

  addButtonInlineMobile: {
    alignSelf: "stretch",
    justifyContent: "center",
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

  workoutRow: {
    display: "grid",
    gridTemplateColumns: "1.2fr 0.8fr 0.8fr 36px",
    gap: 10,
    alignItems: "center",
    minWidth: 0,
  },

  workoutRowMobile: {
    gridTemplateColumns: "1fr",
    gap: 8,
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

  textarea: {
    width: "100%",
    minHeight: 90,
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 12,
    outline: "none",
    background: "white",
    resize: "vertical",
    fontSize: 14,
    color: "#334155",
    minWidth: 0,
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

  secondaryButton: {
    marginTop: 12,
    width: "100%",
    border: "1px solid #cbd5e1",
    borderRadius: 14,
    padding: "10px 12px",
    background: "white",
    color: "#0f172a",
    fontWeight: 600,
    cursor: "pointer",
  },

  foodGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 260px",
    gap: 16,
    minWidth: 0,
  },

  foodGridMobile: {
    gridTemplateColumns: "1fr",
  },

  label: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 6,
  },

  resultBox: {
    marginTop: 18,
    background: "#eef2ff",
    border: "1px solid #c7d2fe",
    borderRadius: 18,
    padding: 16,
  },

  resultLabel: {
    fontSize: 13,
    color: "#64748b",
  },

  resultValue: {
    marginTop: 8,
    fontSize: 30,
    fontWeight: 800,
    color: "#0f172a",
    wordBreak: "break-word",
  },

  resultValueMobile: {
    fontSize: 24,
  },

  resultSub: {
    marginTop: 6,
    fontSize: 13,
    color: "#64748b",
    lineHeight: 1.5,
    wordBreak: "break-word",
  },

  smallTitle: {
    fontSize: 16,
    fontWeight: 700,
    marginBottom: 12,
    color: "#0f172a",
  },

  foodItem: {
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

  foodName: {
    wordBreak: "break-word",
  },

  foodCal: {
    flexShrink: 0,
  },
};