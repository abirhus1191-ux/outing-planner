import React from "react";
import "./Calendar.css";

export default function Calendar({ month, year, availability, currentUser, onToggle }) {
  const getDaysInMonth = (month, year) => {
    const date = new Date(year, month, 1);
    const days = [];
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0); // normalize (ignore time)

  const days = getDaysInMonth(month, year);
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sunday
  const blanks = Array(firstDay).fill(null);

  return (
    <div className="calendar">
      <div className="calendar-header">
        {new Date(year, month).toLocaleString("default", { month: "long", year: "numeric" })}
      </div>

      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
        <div key={d} className="calendar-day inactive">
          {d}
        </div>
      ))}

      {blanks.map((_, i) => (
        <div key={`blank-${i}`} className="calendar-day inactive"></div>
      ))}

      {days.map(d => {
        const dateStr = d.toISOString().split("T")[0];
        const isPast = d < today;
        const dayAvail = availability.filter(a => a.date === dateStr);

        return (
          <div
            key={dateStr}
            className={`calendar-day ${isPast ? "inactive" : ""}`}
            onClick={isPast ? undefined : () => onToggle(dateStr)}
          >
            <div className="date-label">{d.getDate()}</div>
            <div className="availability">
              {dayAvail.map(a => (
                <div
                  key={a.name}
                  className="dot"
                  title={a.name}
                  style={{ backgroundColor: a.colour }}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
