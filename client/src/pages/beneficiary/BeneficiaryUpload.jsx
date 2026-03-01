import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { loansAPI, submissionsAPI } from '../../services/api';
import { saveOfflineSubmission, getPendingCount, getUnsyncedSubmissions, deleteOfflineSubmissionById } from '../../utils/offlineDB';
import Card from '../../components/Card';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'video/mp4'];
const MAX_SIZE = 10 * 1024 * 1024;

export default function BeneficiaryUpload() {
  const [loans, setLoans] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState('');
  const [file, setFile] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [offlinePending, setOfflinePending] = useState(0);

  const dataURLtoFile = (dataUrl, fileName) => {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    const u8 = new Uint8Array(bstr.length);
    for (let i = 0; i < bstr.length; i++) u8[i] = bstr.charCodeAt(i);
    return new File([new Blob([u8], { type: mime })], fileName || 'upload', { type: mime });
  };

  const syncOfflineSubmissions = async () => {
    if (!navigator.onLine) return;
    const unsynced = await getUnsyncedSubmissions();
    for (const item of unsynced) {
      try {
        const file = item.fileDataUrl ? dataURLtoFile(item.fileDataUrl, item.fileName || 'proof') : null;
        if (!file) continue;
        const formData = new FormData();
        formData.append('loanId', item.loanId);
        formData.append('latitude', item.latitude);
        formData.append('longitude', item.longitude);
        formData.append('timestamp', item.timestamp);
        formData.append('file', file);
        await submissionsAPI.create(formData);
        await deleteOfflineSubmissionById(item.id);
        setOfflinePending((c) => Math.max(0, c - 1));
        toast.success('Offline submission synced');
      } catch (err) {
        console.warn('Sync failed for item', item.id, err);
      }
    }
  };

  useEffect(() => {
    loansAPI.getBeneficiaryLoans().then(({ data }) => setLoans(data.data || [])).catch(() => setLoans([]));
    getPendingCount().then(setOfflinePending);
  }, []);

  useEffect(() => {
    const onOnline = () => {
      syncOfflineSubmissions();
      getPendingCount().then(setOfflinePending);
    };
    window.addEventListener('online', onOnline);
    if (navigator.onLine) syncOfflineSubmissions().then(() => getPendingCount().then(setOfflinePending));
    return () => window.removeEventListener('online', onOnline);
  }, []);

  const getLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => reject(err),
        { enableHighAccuracy: true }
      );
    });
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!ALLOWED_TYPES.includes(f.type)) {
      toast.error('Only JPG, PNG, MP4 allowed');
      return;
    }
    if (f.size > MAX_SIZE) {
      toast.error('Max size 10MB');
      return;
    }
    setFile(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedLoan || !file) {
      toast.error('Select loan and choose a file');
      return;
    }
    let coords = location;
    if (!coords) {
      try {
        coords = await getLocation();
      } catch (err) {
        toast.error('Could not get location. Enable location access.');
        return;
      }
    }
    const timestamp = new Date().toISOString();
    setLoading(true);

    const formData = new FormData();
    formData.append('loanId', selectedLoan);
    formData.append('latitude', coords.lat);
    formData.append('longitude', coords.lng);
    formData.append('timestamp', timestamp);
    formData.append('file', file);

    try {
      if (navigator.onLine) {
        await submissionsAPI.create(formData);
        toast.success('Proof uploaded successfully');
        setFile(null);
        setSelectedLoan('');
        setLocation(null);
      } else {
        const reader = new FileReader();
        reader.onload = async () => {
          await saveOfflineSubmission({
            loanId: selectedLoan,
            latitude: coords.lat,
            longitude: coords.lng,
            timestamp,
            fileDataUrl: reader.result,
            fileName: file.name,
            fileType: file.type,
          });
          setOfflinePending((c) => c + 1);
          toast.success('Saved offline. Will sync when online.');
          setFile(null);
          setSelectedLoan('');
        };
        reader.readAsDataURL(file);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Upload Asset Proof</h1>
      {offlinePending > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-2 rounded-lg text-sm">
          {offlinePending} submission(s) pending sync when you are back online.
        </div>
      )}
      <Card title="New submission">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Loan</label>
            <select
              value={selectedLoan}
              onChange={(e) => setSelectedLoan(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gov-blue"
              required
            >
              <option value="">Select loan</option>
              {loans.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.loanType} – {l.assetType} (₹{Number(l.loanAmount).toLocaleString()})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Image or Video (JPG, PNG, MP4 – max 10MB)</label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.mp4"
              onChange={handleFileChange}
              className="w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-gov-blue file:text-white"
            />
            {file && <p className="text-xs text-slate-500 mt-1">{file.name}</p>}
          </div>
          <div>
            <button
              type="button"
              onClick={async () => {
                try {
                  const coords = await getLocation();
                  setLocation(coords);
                  toast.success('Location captured');
                } catch {
                  toast.error('Could not get location');
                }
              }}
              className="text-sm text-gov-blue hover:underline"
            >
              {location ? 'Location captured ✓' : 'Capture location'}
            </button>
            {location && (
              <p className="text-xs text-slate-500 mt-1">
                Lat: {location.lat.toFixed(5)}, Long: {location.lng.toFixed(5)}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={loading || !file}
            className="px-4 py-2 bg-gov-blue text-white rounded-lg hover:bg-gov-dark disabled:opacity-50"
          >
            {loading ? 'Uploading...' : 'Upload Proof'}
          </button>
        </form>
      </Card>
    </div>
  );
}
