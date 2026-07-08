export default function DataPanel({ toolbar, pagination, children }) {
  return (
    <div className="rounded-xl border border-border bg-card text-card-foreground shadow">
      {toolbar && <div className="border-b border-border p-4">{toolbar}</div>}
      {children}
      {pagination && (
        <div className="border-t border-border p-4">{pagination}</div>
      )}
    </div>
  );
}
