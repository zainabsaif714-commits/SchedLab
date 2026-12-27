import React, { useState, useEffect } from "react";

const initialForm = { arrivalTime: "", burstTime: "", priority: "" };

export default function ScenarioBuilder({ processes, setProcesses }) {
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    try {
      const timer = setTimeout(() => setLoading(false), 300);
      return () => clearTimeout(timer);
    } catch {
      setPageError("Failed to load scenario builder. Please refresh.");
      setLoading(false);
    }
  }, []);

  const validate = () => {
    const newErrors = {};

    if (form.arrivalTime === "" || Number(form.arrivalTime) < 0 || !Number.isFinite(Number(form.arrivalTime))) {
      newErrors.arrivalTime = "Arrival time must be 0 or greater.";
    }
    if (form.burstTime === "" || Number(form.burstTime) <= 0 || !Number.isFinite(Number(form.burstTime))) {
      newErrors.burstTime = "Burst time must be greater than 0.";
    }
    if (form.priority === "" || Number(form.priority) < 0 || !Number.isFinite(Number(form.priority))) {
      newErrors.priority = "Priority must be 0 or greater.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const processData = {
      id: editingId ?? Date.now(),
      name: editingId
        ? processes.find((p) => p.id === editingId)?.name
        : `P${processes.length + 1}`,
      arrivalTime: Number(form.arrivalTime),
      burstTime: Number(form.burstTime),
      priority: Number(form.priority),
    };

    if (editingId !== null) {
      setProcesses(processes.map((p) => (p.id === editingId ? processData : p)));
      setEditingId(null);
    } else {
      setProcesses([...processes, processData]);
    }

    setForm(initialForm);
    setErrors({});
  };

  const handleEdit = (proc) => {
    setEditingId(proc.id);
    setForm({
      arrivalTime: String(proc.arrivalTime),
      burstTime: String(proc.burstTime),
      priority: String(proc.priority),
    });
    setErrors({});
  };

  const handleDelete = (id) => {
    setProcesses(processes.filter((p) => p.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm(initialForm);
    }
  };

  if (loading) {
    return <div style={styles.stateBox}>Loading scenario builder...</div>;
  }

  if (pageError) {
    return <div style={{ ...styles.stateBox, color: "#b91c1c" }}>{pageError}</div>;
  }

  return (
    <section style={styles.container}>
      <h2 style={styles.heading}>Scenario Builder</h2>

      <form onSubmit={handleSubmit} style={styles.form} noValidate>
        <div style={styles.field}>
          <label style={styles.label}>Arrival Time</label>
          <input
            type="number"
            min="0"
            value={form.arrivalTime}
            onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })}
            placeholder="e.g. 0"
            style={styles.input}
          />
          {errors.arrivalTime && <span style={styles.error}>{errors.arrivalTime}</span>}
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Burst Time</label>
          <input
            type="number"
            min="1"
            value={form.burstTime}
            onChange={(e) => setForm({ ...form, burstTime: e.target.value })}
            placeholder="e.g. 5"
            style={styles.input}
          />
          {errors.burstTime && <span style={styles.error}>{errors.burstTime}</span>}
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Priority</label>
          <input
            type="number"
            min="0"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            placeholder="e.g. 1"
            style={styles.input}
          />
          {errors.priority && <span style={styles.error}>{errors.priority}</span>}
        </div>

        <div style={styles.buttonGroup}>
          <button type="submit" style={styles.primaryBtn}>
            {editingId !== null ? "Update Process" : "Add Process"}
          </button>
          {editingId !== null && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(initialForm);
                setErrors({});
              }}
              style={styles.secondaryBtn}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {processes.length === 0 ? (
        <div style={styles.stateBox}>No processes added yet. Add a process above to start testing.</div>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Process</th>
                <th style={styles.th}>Arrival</th>
                <th style={styles.th}>Burst</th>
                <th style={styles.th}>Priority</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {processes.map((p) => (
                <tr key={p.id}>
                  <td style={styles.td}>{p.name}</td>
                  <td style={styles.td}>{p.arrivalTime}</td>
                  <td style={styles.td}>{p.burstTime}</td>
                  <td style={styles.td}>{p.priority}</td>
                  <td style={styles.td}>
                    <button onClick={() => handleEdit(p)} style={styles.editBtn}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(p.id)} style={styles.deleteBtn}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

const styles = {
  container: { maxWidth: "800px", margin: "16px auto", padding: "16px", fontFamily: "sans-serif" },
  heading: { fontSize: "1.25rem", marginBottom: "12px" },
  form: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px", marginBottom: "16px" },
  field: { display: "flex", flexDirection: "column" },
  label: { fontSize: "0.875rem", marginBottom: "4px", fontWeight: 600 },
  input: { padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.95rem" },
  error: { color: "#dc2626", fontSize: "0.75rem", marginTop: "4px" },
  buttonGroup: { display: "flex", gap: "8px", alignItems: "flex-end" },
  primaryBtn: { padding: "9px 14px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" },
  secondaryBtn: { padding: "9px 14px", backgroundColor: "#e2e8f0", color: "#1e293b", border: "none", borderRadius: "6px", cursor: "pointer" },
  stateBox: { padding: "16px", textAlign: "center", backgroundColor: "#f8fafc", borderRadius: "8px", color: "#475569" },
  tableWrapper: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", minWidth: "360px" },
  th: { textAlign: "left", padding: "8px", borderBottom: "2px solid #cbd5e1", fontSize: "0.875rem" },
  td: { padding: "8px", borderBottom: "1px solid #e2e8f0", fontSize: "0.875rem" },
  editBtn: { marginRight: "6px", padding: "4px 8px", backgroundColor: "#f59e0b", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" },
  deleteBtn: { padding: "4px 8px", backgroundColor: "#ef4444", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" },
};
