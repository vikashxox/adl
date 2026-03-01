import { useState, useEffect } from 'react';
import { usersAPI } from '../../services/api';
import Card from '../../components/Card';
import toast from 'react-hot-toast';

const ROLES = ['beneficiary', 'officer', 'admin'];

export default function AdminUsers() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', search: '', page: 1 });
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', mobile: '', district: '', password: '', role: 'beneficiary' });

  const fetchList = () => {
    setLoading(true);
    usersAPI
      .list(filters)
      .then(({ data }) => setList(data.data || []))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchList();
  }, [filters.role, filters.search, filters.page]);

  const handleAddOfficer = async (e) => {
    e.preventDefault();
    if (!form.name || !form.mobile || !form.password) {
      toast.error('Name, mobile and password required');
      return;
    }
    try {
      await usersAPI.addOfficer({ name: form.name, mobile: form.mobile, district: form.district, password: form.password });
      toast.success('Officer added');
      setModal(null);
      setForm({ name: '', mobile: '', district: '', password: '', role: 'beneficiary' });
      fetchList();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleAddBeneficiary = async (e) => {
    e.preventDefault();
    if (!form.name || !form.mobile || !form.password) {
      toast.error('Name, mobile and password required');
      return;
    }
    try {
      await usersAPI.addBeneficiary({ name: form.name, mobile: form.mobile, district: form.district, password: form.password });
      toast.success('Beneficiary added');
      setModal(null);
      setForm({ name: '', mobile: '', district: '', password: '', role: 'beneficiary' });
      fetchList();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h1 className="text-xl font-bold text-slate-800">Users</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setModal('officer')}
            className="px-3 py-2 bg-gov-blue text-white text-sm rounded-lg hover:bg-gov-dark"
          >
            Add Officer
          </button>
          <button
            onClick={() => setModal('beneficiary')}
            className="px-3 py-2 bg-gov-blue text-white text-sm rounded-lg hover:bg-gov-dark"
          >
            Add Beneficiary
          </button>
        </div>
      </div>
      <Card>
        <div className="flex flex-wrap gap-3">
          <select
            value={filters.role}
            onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value, page: 1 }))}
            className="px-3 py-1.5 border rounded-lg text-sm"
          >
            <option value="">All roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Search name or mobile"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
            className="px-3 py-1.5 border rounded-lg text-sm w-48"
          />
        </div>
      </Card>
      {loading ? (
        <p className="text-slate-600">Loading...</p>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Mobile</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">District</th>
                </tr>
              </thead>
              <tbody>
                {list.map((u) => (
                  <tr key={u._id} className="border-b">
                    <td className="py-2 pr-4 font-medium">{u.name}</td>
                    <td className="py-2 pr-4">{u.mobile}</td>
                    <td className="py-2 pr-4 capitalize">{u.role}</td>
                    <td className="py-2 pr-4">{u.district || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {modal === 'officer' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h2 className="font-bold mb-4">Add Officer</h2>
            <form onSubmit={handleAddOfficer} className="space-y-3">
              <input type="text" placeholder="Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required />
              <input type="tel" placeholder="Mobile" value={form.mobile} onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required />
              <input type="text" placeholder="District" value={form.district} onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
              <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-gov-blue text-white rounded-lg">Add</button>
                <button type="button" onClick={() => setModal(null)} className="flex-1 py-2 border rounded-lg">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {modal === 'beneficiary' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h2 className="font-bold mb-4">Add Beneficiary</h2>
            <form onSubmit={handleAddBeneficiary} className="space-y-3">
              <input type="text" placeholder="Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required />
              <input type="tel" placeholder="Mobile" value={form.mobile} onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required />
              <input type="text" placeholder="District" value={form.district} onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
              <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-gov-blue text-white rounded-lg">Add</button>
                <button type="button" onClick={() => setModal(null)} className="flex-1 py-2 border rounded-lg">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
