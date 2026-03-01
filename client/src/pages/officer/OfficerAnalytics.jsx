import { useState, useEffect } from 'react';
import { submissionsAPI } from '../../services/api';
import { loansAPI } from '../../services/api';
import Card from '../../components/Card';

export default function OfficerAnalytics() {
  const [submissions, setSubmissions] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      submissionsAPI.officer({}).then((r) => r.data.data || []),
      loansAPI.list().then((r) => r.data.data || []),
    ])
      .then(([subs, ln]) => {
        setSubmissions(subs);
        setLoans(ln);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const total = submissions.length;
  const approved = submissions.filter((s) => s.officerStatus === 'Approved').length;
  const rejected = submissions.filter((s) => s.officerStatus === 'Rejected').length;
  const pending = submissions.filter((s) => s.officerStatus === 'Pending').length;
  const fraudFlagged = submissions.filter((s) => (s.aiRiskScore || 0) >= 71).length;

  const byLoanType = loans.reduce((acc, l) => {
    acc[l.loanType] = (acc[l.loanType] || 0) + 1;
    return acc;
  }, {});

  const fraudByLoanType = submissions
    .filter((s) => (s.aiRiskScore || 0) >= 71)
    .reduce((acc, s) => {
      const t = s.loanId?.loanType || 'Other';
      acc[t] = (acc[t] || 0) + 1;
      return acc;
    }, {});

  if (loading) return <p className="text-slate-600">Loading...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Analytics</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-sm text-slate-600">Total submissions</p>
          <p className="text-2xl font-bold text-gov-blue">{total}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-600">Approved</p>
          <p className="text-2xl font-bold text-green-600">{approved}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-600">Rejected</p>
          <p className="text-2xl font-bold text-red-600">{rejected}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-600">Fraud flagged</p>
          <p className="text-2xl font-bold text-amber-600">{fraudFlagged}</p>
        </Card>
      </div>
      <Card title="Loan type distribution">
        <ul className="space-y-1 text-sm">
          {Object.entries(byLoanType).map(([type, count]) => (
            <li key={type} className="flex justify-between">
              <span>{type}</span>
              <span className="font-medium">{count}</span>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Fraud % by loan type (placeholder)">
        <ul className="space-y-1 text-sm">
          {Object.entries(fraudByLoanType).map(([type, count]) => (
            <li key={type} className="flex justify-between">
              <span>{type}</span>
              <span className="font-medium">{count} flagged</span>
            </li>
          ))}
          {Object.keys(fraudByLoanType).length === 0 && <p className="text-slate-500">No fraud flagged submissions</p>}
        </ul>
      </Card>
    </div>
  );
}
