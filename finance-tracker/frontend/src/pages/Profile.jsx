import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProfile, changePassword } from '../services/api';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  useEffect(() => {
    getProfile()
      .then((res) => setProfile(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');
    if (pwForm.newPassword.length < 6) return setPwError('New password must be at least 6 characters');
    if (pwForm.newPassword !== pwForm.confirmPassword) return setPwError('Passwords do not match');
    setPwLoading(true);
    try {
      await changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwSuccess('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => { setPwSuccess(''); setShowChangePassword(false); }, 2000);
    } catch (err) {
      setPwError(err.response?.data?.message || 'Failed to change password');
    } finally { setPwLoading(false); }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const displayProfile = profile || user;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 animate-slide-up">
      <h1 className="text-2xl font-bold text-white mb-6">My Profile</h1>

      {/* Profile Card */}
      <div className="card p-6 mb-6">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-700/50">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-indigo-600/30">
            {displayProfile?.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{displayProfile?.username}</h2>
            <p className="text-slate-400 text-sm">{displayProfile?.email}</p>
            <span className="inline-flex items-center gap-1 mt-1 text-xs text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full border border-emerald-400/20">
              ✓ Verified
            </span>
          </div>
        </div>

        {/* Info Rows */}
        <div className="space-y-4">
          {[
            { label: 'Username', value: displayProfile?.username, icon: '👤' },
            { label: 'Email', value: displayProfile?.email, icon: '✉️' },
            { label: 'Password', value: '••••••••••••', icon: '🔒' },
            { label: 'Member Since', value: displayProfile?.createdAt ? new Date(displayProfile.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : '—', icon: '📅' },
          ].map(({ label, value, icon }) => (
            <div key={label} className="flex items-center gap-4 p-3 rounded-xl bg-slate-900/40">
              <span className="text-lg w-8 text-center">{icon}</span>
              <div className="flex-1">
                <p className="text-xs text-slate-500 uppercase tracking-wider">{label}</p>
                <p className="text-sm font-medium text-slate-200 mt-0.5">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <button
          onClick={() => { setShowChangePassword(!showChangePassword); setPwError(''); setPwSuccess(''); }}
          className="btn-secondary w-full flex items-center justify-between"
        >
          <span className="flex items-center gap-2">🔐 Change Password</span>
          <span className={`transition-transform ${showChangePassword ? 'rotate-180' : ''}`}>▾</span>
        </button>

        {/* Change Password Form */}
        {showChangePassword && (
          <div className="card p-5 animate-slide-up">
            <form onSubmit={handleChangePassword} className="space-y-4">
              {pwError && (
                <div className="text-red-400 text-sm bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-3">{pwError}</div>
              )}
              {pwSuccess && (
                <div className="text-emerald-400 text-sm bg-emerald-900/20 border border-emerald-800/40 rounded-xl px-4 py-3">{pwSuccess}</div>
              )}

              <div>
                <label className="label">Current Password</label>
                <input type="password" className="input-field" placeholder="Your current password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
              </div>
              <div>
                <label className="label">New Password</label>
                <input type="password" className="input-field" placeholder="Min 6 characters" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
              </div>
              <div>
                <label className="label">Confirm New Password</label>
                <input type="password" className="input-field" placeholder="Repeat new password" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={pwLoading} className="btn-primary flex-1">
                  {pwLoading ? 'Saving...' : 'Save Password'}
                </button>
                <button type="button" onClick={() => setShowChangePassword(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl border border-red-600/30 text-red-400 hover:bg-red-600/10 font-semibold transition-all"
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
}
