import React, { useState } from "react";

const ALGORITHMS = ["FCFS", "SJF", "Priority"];

function simulateAlgorithm(name, processes) {
  const list = processes.map((p) => ({ ...p }));
  let time = 0;
  const completed = [];
  const gantt = [];

  if (name === "FCFS") {
    list.sort((a, b) => a.arrivalTime - b.arrivalTime);
    for (const p of list) {
      if (time < p.arrivalTime) time = p.arrivalTime;
      const start = time;
      const end = start + p.burstTime;
      const waitingTime = start - p.arrivalTime;
      gantt.push({ name: p.name, start, end });
      completed.push({ ...p, waitingTime });
      time = end;
    }
  } else {
    const remaining = [...list];
    while (remaining.length > 0) {
      const available = remaining.filter((p) => p.arrivalTime <= time);
      if (available.length === 0) {
        time = Math.min(...remaining.map((p) => p.arrivalTime));
        continue;
      }
      available.sort((a, b) =>
        name === "SJF" ? a.burstTime - b.burstTime : a.priority - b.priority
      );
      const p = available[0];
      const idx = remaining.findIndex((item) => item.id === p.id);
      remaining.splice(idx, 1);

      const start = time;
      const end = start + p.burstTime;
      const waitingTime = start - p.arrivalTime;
      gantt.push({ name: p.name, start, end });
      completed.push({ ...p, waitingTime });
      time = end;
    }
  }

  const avgWaitingTime =
    completed.reduce((sum, p) => sum + p.waitingTime, 0) / completed.length;

  return { algorithm: name, gantt, avgWaitingTime: Number(avgWaitingTime.toFixed(2)) };
}

export default function AlgorithmComparison({ processes }) {
  const [selected, setSelected] = useState(["FCFS", "SJF"]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleAlgorithm = (algo) => {
    setError("");
    if (selected.includes(algo)) {
      setSelected(selected.filter((a) => a !== algo));
    } else if (selected.length < 3) {
      setSelected([...selected, algo]);
    } else {
      setError("You can compare up to 3 algorithms at a time.");
    }
  };

  const handleCompare = () => {
    if (processes.length === 0) {
      setError("Please add at least one process in the Scenario Builder first.");
      return;
    }
    if (selected.length < 2) {
      setError("Please select at least 2 algorithms to compare.");
      return;
    }

    setError("");
    setLoading(true);
    setTimeout(() => {
      try {
        const output = selected.map((algo) => simulateAlgorithm(algo, processes));
        setResults(output);
      } catch {
        setError("An error occurred while comparing algorithms.");
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  const bestAvg =
    results.length > 0 ? Math.min(...results.map((r) => r.avgWaitingTime)) : null;

  return (
    <section style={styles.container}>
      <h2 style={styles.heading}>Side-by-Side Algorithm Comparison</h2>

      <div style={styles.selectorRow}>
        {ALGORITHMS.map((algo) => (
          <label key={algo} style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={selected.includes(algo)}
              onChange={() => toggleAlgorithm(algo)}
            />
            <span style={{ marginLeft: "6px" }}>{algo}</span>
          </label>
        ))}

        <button onClick={handleCompare} style={styles.compareBtn}>
          Compare
        </button>
      </div>

      {error && <div style={styles.errorBox}>{error}</div>}
      {loading && <div style={styles.stateBox}>Calculating results...</div>}

      {!loading && results.length === 0 && !error && (
        <div style={styles.stateBox}>
          Select 2 or 3 algorithms and press Compare to view side-by-side results.
        </div>
      )}

      {!loading && results.length > 0 && (
        <div style={styles.grid}>
          {results.map((res) => {
            const isBest = res.avgWaitingTime === bestAvg;
            return (
              <div
                key={res.algorithm}
                style={{
                  ...styles.card,
                  border: isBest ? "2px solid #16a34a" : "1px solid #cbd5e1",
                  backgroundColor: isBest ? "#f0fdf4" : "#ffffff",
                }}
              >
                <div style={styles.cardHeader}>
                  <h3 style={{ margin: 0 }}>{res.algorithm}</h3>
                  {isBest && <span style={styles.badge}>Best</span>}
                </div>

                <p style={styles.metric}>
                  Avg Waiting Time: <strong>{res.avgWaitingTime}</strong>
                </p>

                <div style={styles.gantt}>
                  {res.gantt.map((block, i) => (
                    <div key={i} style={styles.ganttBlock}>
                      <span>{block.name}</span>
                      <small style={styles.ganttTime}>
                        {block.start}–{block.end}
                      </small>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

const styles = {
  container: { maxWidth: "1000px", margin: "16px auto", padding: "16px", fontFamily: "sans-serif" },
  heading: { fontSize: "1.25rem", marginBottom: "12px" },
  selectorRow: { display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", marginBottom: "16px" },
  checkboxLabel: { display: "flex", alignItems: "center", fontSize: "0.95rem", cursor: "pointer" },
  compareBtn: { padding: "8px 16px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" },
  errorBox: { padding: "10px", backgroundColor: "#fef2f2", color: "#b91c1c", borderRadius: "6px", marginBottom: "12px" },
  stateBox: { padding: "16px", textAlign: "center", backgroundColor: "#f8fafc", borderRadius: "8px", color: "#475569" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "14px" },
  card: { padding: "14px", borderRadius: "8px" },
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" },
  badge: { backgroundColor: "#16a34a", color: "#fff", fontSize: "0.75rem", padding: "2px 8px", borderRadius: "12px" },
  metric: { fontSize: "0.95rem", marginBottom: "10px" },
  gantt: { display: "flex", flexWrap: "wrap", gap: "6px" },
  ganttBlock: { padding: "6px 10px", backgroundColor: "#dbeafe", borderRadius: "4px", display: "flex", flexDirection: "column", alignItems: "center", fontSize: "0.85rem" },
  ganttTime: { fontSize: "0.7rem", color: "#334155" },
};
