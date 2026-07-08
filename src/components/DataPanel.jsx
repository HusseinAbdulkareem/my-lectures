export default function DataPanel({ toolbar, pagination, children }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm">
      {toolbar && <div className="border-b border-border p-4 sm:p-6">{toolbar}</div>}
      {children}
      {pagination && (
        <div className="border-t border-border p-4 sm:p-6">{pagination}</div>
      )}
    </div>
  );
}
