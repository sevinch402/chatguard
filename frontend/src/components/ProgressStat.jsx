function ProgressStat({ label, value, total, colorClass = "blue" }) {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className="progress-row">
      <div className="progress-row-header">
        <span>{label}</span>
        <span>{percentage}%</span>
      </div>
      <div className="progress-track">
        <div
          className={`progress-fill ${colorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default ProgressStat;
