import { useState, useEffect, useRef } from 'react';
import { RiskBadge, StatusBadge } from '../../components/Badges';

export default function SubmissionModal({ submission, onClose, onStatusChange }) {
  const [remarks, setRemarks] = useState(submission.officerRemarks || '');
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [onClose]);

  const mapUrl = submission.latitude != null && submission.longitude != null
    ? `https://www.google.com/maps?q=${submission.latitude},${submission.longitude}`
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div ref={ref} className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="font-bold text-slate-800">Submission Details</h2>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-700 text-2xl leading-none">&times;</button>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <p className="text-sm font-medium text-slate-700">Beneficiary</p>
            <p>{submission.beneficiaryId?.name} · {submission.beneficiaryId?.mobile} · {submission.beneficiaryId?.district}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700">Loan</p>
            <p>{submission.loanId?.loanType} – {submission.loanId?.assetType} (₹{Number(submission.loanId?.loanAmount).toLocaleString()})</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-700">AI Risk:</span>
            <RiskBadge score={submission.aiRiskScore} />
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {submission.duplicateCheck && <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded">Duplicate</span>}
            {submission.objectDetected && <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded">Object detected</span>}
            {submission.geoMismatch && <span className="bg-red-100 text-red-800 px-2 py-0.5 rounded">Geo mismatch</span>}
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700">Timestamp</p>
            <p>{new Date(submission.timestamp).toLocaleString()}</p>
          </div>
          {mapUrl && (
            <div>
              <p className="text-sm font-medium text-slate-700 mb-1">Location</p>
              <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="text-gov-blue hover:underline text-sm">
                View on Google Maps ({submission.latitude?.toFixed(4)}, {submission.longitude?.toFixed(4)})
              </a>
            </div>
          )}
          {submission.imageUrl && (
            <div>
              <p className="text-sm font-medium text-slate-700 mb-1">Proof</p>
              {/\.(mp4|webm)$/i.test(submission.imageUrl) ? (
                <video src={submission.imageUrl} controls className="w-full rounded max-h-48" />
              ) : (
                <img src={submission.imageUrl} alt="Proof" className="w-full rounded max-h-64 object-contain bg-slate-100" />
              )}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Remarks</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              placeholder="Optional remarks"
            />
          </div>
          {submission.officerStatus === 'Pending' && (
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => onStatusChange(submission._id, 'Approved', remarks)}
                className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => onStatusChange(submission._id, 'Rejected', remarks)}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Reject
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
