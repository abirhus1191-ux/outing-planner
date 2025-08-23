import React, { useState, useEffect } from "react";
import { login, getAvailability, toggleAvailability } from "./api";
import Calendar from "./Calendar";

export default function App() {
  const [name, setName] = useState("");
  const [user, setUser] = useState(null);
  const [availability, setAvailability] = useState([]);

  useEffect(() => {
    if (user) refreshAvailability();
  }, [user]);

  async function refreshAvailability() {
    const data = await getAvailability();
    setAvailability(data);
  }

  async function handleLogin() {
    if (!name.trim()) return;
    const u = await login(name);
    setUser(u);
  }

  async function handleToggle(date) {
    await toggleAvailability(user.name, date);
    refreshAvailability();
  }
  // --- Helper: Format date as dd.mm.yyyy ---
  function formatDate(dateStr) {
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
  }

  if (!user) {
    return (
      <div style={{ padding: "20px" }}>
        <h2>Enter your name:</h2>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Your name"
        />
        <button onClick={handleLogin}>Join</button>
      </div>
    );
  }

  // --- Summary Logic ---
  const allUsers = [...new Set(availability.map(a => a.name))];

  function getSummary(month, year) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const results = { everyone: [], almostEveryone: [] };

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = new Date(year, month, d).toISOString().split("T")[0];
      const availUsers = availability.filter(a => a.date === dateStr).map(a => a.name);

      if (availUsers.length === allUsers.length) {
        results.everyone.push(dateStr);
      } else if (availUsers.length === allUsers.length - 1) {
        const missing = allUsers.find(u => !availUsers.includes(u));
        results.almostEveryone.push({ date: dateStr, missing });
      }
    }
    return results;
  }

  const augustSummary = getSummary(7, 2025); // August
  const septemberSummary = getSummary(8, 2025); // September

  return (
    <div style={{ padding: "20px" }}>
      <h2>Hello {user.name}!</h2>

      {/* August 2025 */}
      <Calendar
        month={7}
        year={2025}
        availability={availability}
        currentUser={user}
        onToggle={handleToggle}
      />

      {/* September 2025 */}
      <Calendar
        month={8}
        year={2025}
        availability={availability}
        currentUser={user}
        onToggle={handleToggle}
      />

      {/* Summary Section */}
      <div style={{ marginTop: "20px", borderTop: "1px solid #ddd", paddingTop: "10px" }}>
        <h3>Summary</h3>

        <p><strong>Everyone free:</strong></p>
        <ul>
          {[...augustSummary.everyone, ...septemberSummary.everyone].map(date => (
            <li key={date}>{formatDate(date)}</li>
          ))}
        </ul>

        <p style={{ fontSize: "0.9em", marginTop: "10px" }}>
          <strong>Everyone but one person free:</strong>
        </p>
        <ul style={{ fontSize: "0.9em" }}>
          {[...augustSummary.almostEveryone, ...septemberSummary.almostEveryone].map(({ date, missing }) => (
            <li key={date}>{formatDate(date)} (missing: {missing})</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
