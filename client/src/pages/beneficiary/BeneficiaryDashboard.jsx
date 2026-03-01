import { useState, useEffect } from 'react';
import { loansAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import { StatusBadge } from '../../components/Badges';

export default function BeneficiaryDashboard() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loansAPI
      .getBeneficiaryLoans()
      .then(({ data }) => setLoans(data.data || []))
      .catch(() => setLoans([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">My Dashboard</h1>
      <p className="text-slate-600">Welcome, {user?.name}. Here is your loan summary.</p>
      {loading ? (
        <p className="text-slate-500">Loading loans...</p>
      ) : loans.length === 0 ? (
        <Card>
          <p className="text-slate-600">No loans assigned yet.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loans.map((loan) => (
            <Card key={loan._id} className="border-l-4 border-l-gov-blue">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <span className="font-medium text-slate-800">{loan.loanType}</span>
                  <StatusBadge status={loan.status} />
                </div>
                <p className="text-sm text-slate-600">Asset: {loan.assetType}</p>
                <p className="text-sm text-slate-600">
                  Amount: ₹{Number(loan.loanAmount).toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">
                  Sanctioned: {new Date(loan.sanctionDate).toLocaleDateString()}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
