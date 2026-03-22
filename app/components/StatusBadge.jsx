export default function StatusBadge({ status }) {
  const styles = {
    paid: { background: "#16a34a" },
    unpaid: { background: "#dc2626" },
    overdue: { background: "#f59e0b" },
    draft: { background: "#6b7280" }
  };

  return (
    <span
      style={{
        padding: "4px 10px",
        borderRadius: "999px",
        color: "white",
        fontSize: "12px",
        ...styles[status]
      }}
    >
      {status}
    </span>
  );
}