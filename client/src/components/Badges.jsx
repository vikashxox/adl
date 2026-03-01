export function RiskBadge({ score }) {
  if (score == null) return null;
  const n = Number(score);
  let color = 'bg-green-100 text-green-800';
  if (n >= 71) color = 'bg-red-100 text-red-800';
  else if (n >= 31) color = 'bg-yellow-100 text-yellow-800';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${color}`}>
      {n} ({(n <= 30 && 'Low') || (n <= 70 && 'Medium') || 'High'})
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    Pending: 'bg-amber-100 text-amber-800',
    Approved: 'bg-green-100 text-green-800',
    Rejected: 'bg-red-100 text-red-800',
    Active: 'bg-blue-100 text-blue-800',
    Closed: 'bg-slate-100 text-slate-800',
    Defaulted: 'bg-red-100 text-red-800',
  };
  const c = map[status] || 'bg-slate-100 text-slate-800';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${c}`}>
      {status}
    </span>
  );
}
