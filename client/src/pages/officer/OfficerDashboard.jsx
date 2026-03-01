import { useState, useEffect } from 'react';
import { loansAPI } from '../../services/api';
import Card from '../../components/Card';

export default function OfficerDashboard() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loansAPI
      .list()
      .then(({ data }) => setLoans(data.data || []))
      .catch(() => setLoans([]))
      .finally(() => setLoading(false));
  }, []);

  const beneficiaries = [...new Map(loans.map((l) => [l.beneficiaryId?._id, l.beneficiaryId]).filter(([, b]) => b)).values()];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Officer Dashboard</h1>
      <p className="text-slate-600">Assigned beneficiaries and loans.</p>
      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Card title="Assigned loans">
            <p className="text-2xl font-bold text-gov-blue">{loans.length}</p>
            <p className="text-sm text-slate-600">Total loans under you</p>
          </Card>
          <Card title="Assigned beneficiaries">
            <p className="text-2xl font-bold text-gov-blue">{beneficiaries.length}</p>
            <p className="text-sm text-slate-600">Unique beneficiaries</p>
          </Card>
          {beneficiaries.length > 0 && (
            <Card title="Beneficiaries" className="md:col-span-2">
              <ul className="divide-y divide-slate-100">
                {beneficiaries.map((b) => (
                  <li key={b._id} className="py-2 flex justify-between text-sm">
                    <span className="font-medium">{b.name}</span>
                    <span className="text-slate-600">{b.mobile} · {b.district}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
