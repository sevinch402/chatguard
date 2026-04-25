function SummaryCard({ title, value, tone = "default" }) {
  return (
    <article className={`summary-card ${tone}`}>
      <p className="summary-title">{title}</p>
      <p className="summary-value">{value}</p>
    </article>
  );
}

export default SummaryCard;
