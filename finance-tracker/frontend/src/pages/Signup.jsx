import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sendSignupOTP, signup } from '../services/api';

const STEPS = { EMAIL: 0, OTP: 1, DETAILS: 2 };

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState(STEPS.EMAIL);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [form, setForm] = useState({ username: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  const startResendTimer = () => {
    setResendTimer(60);
    const interval = setInterval(() => {
      setResendTimer((t) => { if (t <= 1) { clearInterval(interval); return 0; } return t - 1; });
    }, 1000);
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    if (!/\S+@\S+\.\S+/.test(email)) return setError('Enter a valid email');
    setLoading(true);
    try {
      await sendSignupOTP(email);
      setStep(STEPS.OTP);
      startResendTimer();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally { setLoading(false); }
  };

  const handleVerifyOTP = (e) => {
    e.preventDefault();
    setError('');
    if (otp.length !== 6) return setError('Enter the 6-digit OTP');
    setStep(STEPS.DETAILS);
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.username.trim()) return setError('Username is required');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    setLoading(true);
    try {
      const res = await signup({ username: form.username, email, password: form.password, otp });
      login(res.data.user, res.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
      if (err.response?.data?.message?.includes('OTP')) setStep(STEPS.OTP);
    } finally { setLoading(false); }
  };

  const stepTitles = ['Create account', 'Verify email', 'Set up profile'];
  const stepDesc = ['Enter your email to get started', `OTP sent to ${email}`, 'Almost there!'];

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">
        {/* Steps Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[0, 1, 2].map((s) => (
            <React.Fragment key={s}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                s < step ? 'bg-indigo-600 text-white' : s === step ? 'bg-indigo-600 text-white ring-4 ring-indigo-600/30' : 'bg-slate-700 text-slate-400'
              }`}>
                {s < step ? '✓' : s + 1}
              </div>
              {s < 2 && <div className={`h-0.5 w-12 rounded ${s < step ? 'bg-indigo-600' : 'bg-slate-700'}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="card p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-white">{stepTitles[step]}</h1>
            <p className="text-slate-400 text-sm mt-1">{stepDesc[step]}</p>
          </div>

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
                {loading ? 'Sending OTP...' : 'Send OTP →'}
              </button>
            </form>
          )}

          {/* Step 1: OTP */}
          {step === STEPS.OTP && (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div>
                <label className="label">Enter 6-digit OTP</label>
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
                <p className="text-xs text-slate-500 mt-2 text-center">Check your inbox and spam folder</p>
              </div>
              <button type="submit" className="btn-primary w-full">Verify OTP →</button>
              <div className="text-center">
                {resendTimer > 0 ? (
                  <span className="text-sm text-slate-500">Resend in {resendTimer}s</span>
                ) : (
                  <button type="button" onClick={handleSendOTP} disabled={loading} className="text-sm text-indigo-400 hover:text-indigo-300">
                    Resend OTP
                  </button>
                )}
              </div>
            </form>
          )}

          {/* Step 2: Details */}
          {step === STEPS.DETAILS && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="label">Username</label>
                <input type="text" className="input-field" placeholder="johndoe" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} autoFocus />
              </div>
              <div>
                <label className="label">Password</label>
                <input type="password" className="input-field" placeholder="Min 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <input type="password" className="input-field" placeholder="Repeat password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Creating account...' : 'Create Account ✓'}
              </button>
            </form>
          )}

          <p className="text-center text-sm text-slate-400 mt-6">
            Already have an account?{' '}
            <Link to="/signin" className="text-indigo-400 hover:text-indigo-300 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
