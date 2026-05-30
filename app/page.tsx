"use client";

import { useEffect, useState } from "react";

type Result = {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  leanBodyMass: number;
  bmi: number;
  standardWeight: number;
  diffWeight: number;
  weeks: number;
};

type WeightLog = {
  date: string;
  weight: number;
};

export default function Home() {
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [targetWeight, setTargetWeight] = useState("");
  const [goal, setGoal] = useState("cut");
  const [result, setResult] = useState<Result | null>(null);
  const [logs, setLogs] = useState<WeightLog[]>([]);

  useEffect(() => {
    setWeight(localStorage.getItem("weight") || "");
    setHeight(localStorage.getItem("height") || "");
    setBodyFat(localStorage.getItem("bodyFat") || "");
    setTargetWeight(localStorage.getItem("targetWeight") || "");
    setGoal(localStorage.getItem("goal") || "cut");

    const savedLogs = localStorage.getItem("logs");
    if (savedLogs) setLogs(JSON.parse(savedLogs));
  }, []);

  const calculate = () => {
    const w = Number(weight);
    const h = Number(height) / 100;
    const bf = Number(bodyFat);
    const target = Number(targetWeight);

    if (!w || !h || !bf || !target) return;

    localStorage.setItem("weight", weight);
    localStorage.setItem("height", height);
    localStorage.setItem("bodyFat", bodyFat);
    localStorage.setItem("targetWeight", targetWeight);
    localStorage.setItem("goal", goal);

    let caloriesPerKg = 32;
    if (goal === "cut") caloriesPerKg = 28;
    if (goal === "keep") caloriesPerKg = 32;
    if (goal === "bulk") caloriesPerKg = 36;

    const calories = Math.round(w * caloriesPerKg);
    const leanBodyMass = w * (1 - bf / 100);
    const protein = Math.round(leanBodyMass * 2.5);
    const fat = Math.round(w * 0.8);
    const carbs = Math.round((calories - protein * 4 - fat * 9) / 4);

    const bmi = w / (h * h);
    const standardWeight = 22 * h * h;
    const diffWeight = Math.abs(w - target);
    const weeks = Math.ceil(diffWeight / 0.5);

    setResult({
      calories,
      protein,
      fat,
      carbs,
      leanBodyMass: Math.round(leanBodyMass),
      bmi: Math.round(bmi * 10) / 10,
      standardWeight: Math.round(standardWeight * 10) / 10,
      diffWeight: Math.round(diffWeight * 10) / 10,
      weeks,
    });
  };

  const saveTodayWeight = () => {
    const w = Number(weight);
    if (!w) return;

    const today = new Date().toLocaleDateString("ja-JP");
    const newLogs = [...logs, { date: today, weight: w }];

    setLogs(newLogs);
    localStorage.setItem("logs", JSON.stringify(newLogs));
  };

  const resetLogs = () => {
    setLogs([]);
    localStorage.removeItem("logs");
  };

  const mealPlan = result
    ? [
        `朝：オートミール・プロテイン・バナナ`,
        `昼：ご飯または蕎麦・鶏むね肉・野菜`,
        `夜：ご飯・魚または赤身肉・味噌汁`,
        `間食：ギリシャヨーグルト・プロテイン`,
      ]
    : [];

  return (
    <main style={pageStyle}>
      <div style={containerStyle}>
        <p style={brandStyle}>Body Make Support App</p>
        <h1 style={titleStyle}>減量サポートアプリ</h1>
        <p style={textStyle}>
          PFC・BMI・減量予測・食事提案・体重記録をまとめて管理できます。
        </p>

        <Input label="体重（kg）" value={weight} setValue={setWeight} />
        <Input label="身長（cm）" value={height} setValue={setHeight} />
        <Input label="体脂肪率（%）" value={bodyFat} setValue={setBodyFat} />
        <Input
          label="目標体重（kg）"
          value={targetWeight}
          setValue={setTargetWeight}
        />

        <label style={labelStyle}>目的</label>
        <select
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          style={inputStyle}
        >
          <option value="cut">減量</option>
          <option value="keep">維持</option>
          <option value="bulk">増量</option>
        </select>

        <button onClick={calculate} style={buttonStyle}>
          計算する
        </button>

        {result && (
          <>
            <section style={bigCard}>
              <p style={textStyle}>総摂取カロリー</p>
              <h2 style={bigNumberStyle}>{result.calories} kcal</h2>
              <p>除脂肪体重：約{result.leanBodyMass}kg</p>
            </section>

            <section style={gridStyle}>
              <Card title="P" label="タンパク質" value={`${result.protein}g`} />
              <Card title="F" label="脂質" value={`${result.fat}g`} />
              <Card title="C" label="炭水化物" value={`${result.carbs}g`} />
            </section>

            <section style={bigCard}>
              <h2>BMI・標準体重</h2>
              <p>BMI：{result.bmi}</p>
              <p>標準体重：約{result.standardWeight}kg</p>
            </section>

            <section style={bigCard}>
              <h2>目標までの目安</h2>
              <p>目標まで：約{result.diffWeight}kg</p>
              <p>週0.5kgペースなら：約{result.weeks}週間</p>
            </section>

            <section style={bigCard}>
              <h2>栄養バランス</h2>
              <div style={barStyle}>
                <div style={{ flex: result.protein * 4, background: "#6366f1" }} />
                <div style={{ flex: result.fat * 9, background: "#f59e0b" }} />
                <div style={{ flex: result.carbs * 4, background: "#22c55e" }} />
              </div>
              <p style={textStyle}>紫：P / 黄：F / 緑：C</p>
            </section>

            <section style={bigCard}>
              <h2>食事提案例</h2>
              {mealPlan.map((meal, index) => (
                <p key={index}>・{meal}</p>
              ))}
            </section>

            <section style={bigCard}>
              <h2>体重記録</h2>

              <button onClick={saveTodayWeight} style={subButtonStyle}>
                今日の体重を記録する
              </button>

              <button onClick={resetLogs} style={resetButtonStyle}>
                記録をリセット
              </button>

              {logs.length === 0 && <p>まだ記録がありません。</p>}

              {logs.map((log, index) => (
                <div key={index} style={logStyle}>
                  <span>{log.date}</span>
                  <strong>{log.weight}kg</strong>
                </div>
              ))}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function Input({
  label,
  value,
  setValue,
}: {
  label: string;
  value: string;
  setValue: (value: string) => void;
}) {
  return (
    <>
      <label style={labelStyle}>{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        style={inputStyle}
      />
    </>
  );
}

function Card({
  title,
  label,
  value,
}: {
  title: string;
  label: string;
  value: string;
}) {
  return (
    <div style={cardStyle}>
      <p style={cardTitleStyle}>{title}</p>
      <p style={textStyle}>{label}</p>
      <strong style={{ fontSize: "20px" }}>{value}</strong>
    </div>
  );
}

const pageStyle = {
  minHeight: "100vh",
  background: "linear-gradient(135deg, #eef2ff, #f8fafc)",
  padding: "24px",
  fontFamily: "sans-serif",
};

const containerStyle = {
  maxWidth: "560px",
  margin: "0 auto",
  background: "#fff",
  borderRadius: "24px",
  padding: "32px",
  boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
};

const brandStyle = {
  color: "#6366f1",
  fontWeight: "bold",
};

const titleStyle = {
  fontSize: "32px",
};

const textStyle = {
  color: "#64748b",
};

const labelStyle = {
  fontWeight: "bold",
};

const inputStyle = {
  width: "100%",
  padding: "14px",
  marginTop: "8px",
  marginBottom: "20px",
  borderRadius: "12px",
  border: "1px solid #cbd5e1",
  fontSize: "16px",
  boxSizing: "border-box" as const,
};

const buttonStyle = {
  width: "100%",
  padding: "14px",
  borderRadius: "14px",
  border: "none",
  background: "#4f46e5",
  color: "#fff",
  fontSize: "16px",
  fontWeight: "bold",
  cursor: "pointer",
};

const subButtonStyle = {
  width: "100%",
  padding: "12px",
  borderRadius: "12px",
  border: "none",
  background: "#16a34a",
  color: "#fff",
  fontWeight: "bold",
  marginBottom: "10px",
  cursor: "pointer",
};

const resetButtonStyle = {
  width: "100%",
  padding: "12px",
  borderRadius: "12px",
  border: "none",
  background: "#ef4444",
  color: "#fff",
  fontWeight: "bold",
  marginBottom: "16px",
  cursor: "pointer",
};

const bigCard = {
  padding: "20px",
  borderRadius: "18px",
  background: "#eef2ff",
  marginTop: "16px",
};

const bigNumberStyle = {
  fontSize: "32px",
  margin: "8px 0",
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr",
  gap: "12px",
  marginTop: "16px",
};

const cardStyle = {
  background: "#f8fafc",
  borderRadius: "16px",
  padding: "16px",
  textAlign: "center" as const,
  border: "1px solid #e2e8f0",
};

const cardTitleStyle = {
  margin: 0,
  color: "#4f46e5",
  fontWeight: "bold",
  fontSize: "20px",
};

const barStyle = {
  display: "flex",
  height: "24px",
  overflow: "hidden",
  borderRadius: "999px",
};

const logStyle = {
  display: "flex",
  justifyContent: "space-between",
  background: "#fff",
  padding: "12px",
  borderRadius: "12px",
  marginTop: "8px",
};
