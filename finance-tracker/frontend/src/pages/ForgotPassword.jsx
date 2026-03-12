import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword, resetPassword } from '../services/api';

const STEPS = { EMAIL: 0, OTP: 1, NEW_PASSWORD: 2, SUCCESS: 3 };

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(STEPS.EMAIL);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [passwords, setPasswords] = useState({ newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    if (!/\S+@\S+\.\S+/.test(email)) return setError('Enter a valid email');
    setLoading(true);
    try {
      await forgotPassword(email);
      setStep(STEPS.OTP);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally { setLoading(false); }
  };

  const handleVerifyOTP = (e) => {
    e.preventDefault();
    setError('');
    if (otp.length !== 6) return setError('Enter the 6-digit OTP');
    setStep(STEPS.NEW_PASSWORD);
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (passwords.newPassword.length < 6) return setError('Password must be at least 6 characters');
    if (passwords.newPassword !== passwords.confirmPassword) return setError('Passwords do not match');
    setLoading(true);
    try {
      await resetPassword({ email, otp, newPassword: passwords.newPassword });
      setStep(STEPS.SUCCESS);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
      if (err.response?.data?.message?.includes('OTP')) setStep(STEPS.OTP);
    } finally { setLoading(false); }
  };

  if (step === STEPS.SUCCESS) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
        <div className="text-center card p-10 max-w-sm animate-slide-up">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-xl font-bold text-white mb-2">Password Reset!</h2>
          <p className="text-slate-400 text-sm mb-6">Your password has been reset successfully.</p>
          <button onClick={() => navigate('/signin')} className="btn-primary w-full">Go to Sign In</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Reset Password</h1>
          <p className="text-slate-400 text-sm mt-1">We'll send an OTP to verify your identity</p>
        </div>

        <div className="card p-8">
          {error && (
            <div className="mb-4 text-red-400 text-sm bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          {/* Step 0: Email */}
          {step === STEPS.EMAIL && (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div>
                <label className="label">Email Address</label>
                <input type="email" className="input-field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Sending...' : 'Send OTP →'}
              </button>
            </form>
          )}

          {/* Step 1: OTP */}
          {step === STEPS.OTP && (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <p className="text-sm text-slate-400">OTP sent to <span className="text-slate-200 font-medium">{email}</span></p>
              <div>
                <label className="label">Enter OTP</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  className="input-field text-center text-2xl font-mono tracking-widest"
                  placeholder="——————"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  autoFocus
                />
              </div>
              <button type="submit" className="btn-primary w-full">Verify OTP →</button>
              <button type="button" onClick={handleSendOTP} disabled={loading} className="w-full text-sm text-indigo-400 hover:text-indigo-300">
                Resend OTP
              </button>
            </form>
          )}

          {/* Step 2: New Password */}
          {step === STEPS.NEW_PASSWORD && (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="label">New Password</label>
                <input type="password" className="input-field" placeholder="Min 6 characters" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} autoFocus />
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <input type="password" className="input-field" placeholder="Repeat new password" value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Resetting...' : 'Reset Password ✓'}
              </button>
            </form>
          )}

          <p className="text-center text-sm text-slate-400 mt-6">
            <Link to="/signin" className="text-indigo-400 hover:text-indigo-300">← Back to Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
