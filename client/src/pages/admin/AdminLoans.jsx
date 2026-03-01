import { useState, useEffect } from 'react';
import { loansAPI, usersAPI } from '../../services/api';
import Card from '../../components/Card';
import toast from 'react-hot-toast';

const LOAN_TYPES = ['Self-Employment', 'Education', 'Agriculture', 'MSME', 'Housing', 'Other'];

export default function AdminLoans() {
  const [loans, setLoans] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    beneficiaryId: '',
    loanType: 'Self-Employment',
    loanAmount: '',
    assetType: '',
    sanctionDate: '',
    repaymentPeriod: 12,
    interestRate: 0,
    assignedOfficerId: '',
  });

  const fetch = () => {
    setLoading(true);
    Promise.all([
      loansAPI.list().then((r) => r.data.data || []),
      usersAPI.list({ role: 'beneficiary' }).then((r) => r.data.data || []),
      usersAPI.list({ role: 'officer' }).then((r) => r.data.data || []),
    ])
      .then(([ln, ben, off]) => {
        setLoans(ln);
        setBeneficiaries(ben);
        setOfficers(off);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetch();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.beneficiaryId || !form.loanAmount || !form.assetType || !form.sanctionDate) {
      toast.error('Fill required fields');
      return;
    }
    try {
      await loansAPI.create({
        ...form,
        loanAmount: Number(form.loanAmount),
        sanctionDate: form.sanctionDate,
        repaymentPeriod: Number(form.repaymentPeriod) || 12,
        interestRate: Number(form.interestRate) || 0,
        assignedOfficerId: form.assignedOfficerId || undefined,
      });
      toast.success('Loan created');
      setModal(false);
      setForm({ beneficiaryId: '', loanType: 'Self-Employment', loanAmount: '', assetType: '', sanctionDate: '', repaymentPeriod: 12, interestRate: 0, assignedOfficerId: '' });
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-slate-800">Loans</h1>
        <button
          onClick={() => setModal(true)}
          className="px-3 py-2 bg-gov-blue text-white text-sm rounded-lg hover:bg-gov-dark"
        >
          Assign Loan
        </button>
      </div>
      {loading ? (
        <p className="text-slate-600">Loading...</p>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-2 pr-4">Beneficiary</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2 pr-4">Asset</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((l) => (
                  <tr key={l._id} className="border-b">
                    <td className="py-2 pr-4">{l.beneficiaryId?.name}</td>
                    <td className="py-2 pr-4">{l.loanType}</td>
                    <td className="py-2 pr-4">₹{Number(l.loanAmount).toLocaleString()}</td>
                    <td className="py-2 pr-4">{l.assetType}</td>
                    <td className="py-2 pr-4">{l.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h2 className="font-bold mb-4">Assign Loan</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-sm text-slate-600 mb-1">Beneficiary</label>
                <select value={form.beneficiaryId} onChange={(e) => setForm((f) => ({ ...f, beneficiaryId: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required>
                  <option value="">Select</option>
                  {beneficiaries.map((b) => (
                    <option key={b._id} value={b._id}>{b.name} – {b.mobile}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Loan type</label>
                <select value={form.loanType} onChange={(e) => setForm((f) => ({ ...f, loanType: e.target.value }))} className="w-full px-3 py-2 border rounded-lg">
                  {LOAN_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <input type="number" placeholder="Loan amount" value={form.loanAmount} onChange={(e) => setForm((f) => ({ ...f, loanAmount: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required />
              <input type="text" placeholder="Asset type" value={form.assetType} onChange={(e) => setForm((f) => ({ ...f, assetType: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required />
              <input type="date" placeholder="Sanction date" value={form.sanctionDate} onChange={(e) => setForm((f) => ({ ...f, sanctionDate: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required />
              <div>
                <label className="block text-sm text-slate-600 mb-1">Assign officer (optional)</label>
                <select value={form.assignedOfficerId} onChange={(e) => setForm((f) => ({ ...f, assignedOfficerId: e.target.value }))} className="w-full px-3 py-2 border rounded-lg">
                  <option value="">None</option>
                  {officers.map((o) => (
                    <option key={o._id} value={o._id}>{o.name} – {o.district}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-gov-blue text-white rounded-lg">Create</button>
                <button type="button" onClick={() => setModal(false)} className="flex-1 py-2 border rounded-lg">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
