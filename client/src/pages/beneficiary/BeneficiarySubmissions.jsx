import { useState, useEffect } from 'react';
import { submissionsAPI } from '../../services/api';
import Card from '../../components/Card';
import { RiskBadge, StatusBadge } from '../../components/Badges';

export default function BeneficiarySubmissions() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    submissionsAPI
      .my()
      .then(({ data }) => setList(data.data || []))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-600">Loading...</p>;
  if (list.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-slate-800">My Submissions</h1>
        <Card><p className="text-slate-600">No submissions yet.</p></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">My Submissions</h1>
      <div className="space-y-4">
        {list.map((s) => (
          <Card key={s._id}>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-600">
                  Loan: {s.loanId?.loanType} – {s.loanId?.assetType}
                </p>
                <p className="text-xs text-slate-500">
                  {new Date(s.timestamp).toLocaleString()} | {s.latitude?.toFixed(4)}, {s.longitude?.toFixed(4)}
                </p>
              </div>
              <RiskBadge score={s.aiRiskScore} />
              <StatusBadge status={s.officerStatus} />
            </div>
            {s.officerRemarks && (
              <p className="text-sm text-slate-600 mt-2">Remarks: {s.officerRemarks}</p>
            )}
            {s.imageUrl && (
              <div className="mt-2">
                {s.imageUrl.match(/\.(mp4|webm)$/i) ? (
                  <video src={s.imageUrl} controls className="max-h-40 rounded" />
                ) : (
                  <img src={s.imageUrl} alt="Proof" className="max-h-40 rounded object-cover" />
                )}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
