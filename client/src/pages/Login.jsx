import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function Login() {
  const [step, setStep] = useState('mobile');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    if (!mobile.trim()) {
      toast.error('Enter mobile number');
      return;
    }
    setLoading(true);
    try {
      const { data } = await authAPI.requestOTP(mobile.replace(/\D/g, '').slice(-10));
      toast.success(data.message);
      setStep('otp');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp.trim()) {
      toast.error('Enter OTP');
      return;
    }
    setLoading(true);
    try {
      const { data } = await authAPI.verifyOTP(mobile.replace(/\D/g, '').slice(-10), otp);
      login(data.user, data.accessToken);
      toast.success('Login successful');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gov-blue to-gov-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-xl p-6">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gov-blue">MoSJE</h1>
          <p className="text-slate-600 text-sm">Loan Utilization Tracking System</p>
        </div>
        {step === 'mobile' ? (
          <form onSubmit={handleRequestOTP} className="space-y-4">
            <label className="block text-sm font-medium text-slate-700">Mobile Number</label>
            <input
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gov-blue focus:border-transparent"
              maxLength={10}
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-gov-blue text-white font-medium rounded-lg hover:bg-gov-dark disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <p className="text-sm text-slate-600">OTP sent to {mobile}</p>
            <label className="block text-sm font-medium text-slate-700">OTP</label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="6-digit OTP"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gov-blue focus:border-transparent"
              maxLength={6}
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-gov-blue text-white font-medium rounded-lg hover:bg-gov-dark disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify & Login'}
            </button>
            <button
              type="button"
              onClick={() => setStep('mobile')}
              className="w-full py-2 text-slate-600 text-sm hover:text-gov-blue"
            >
              Change number
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
