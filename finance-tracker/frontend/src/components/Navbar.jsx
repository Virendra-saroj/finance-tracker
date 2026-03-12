import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-600/30 group-hover:bg-indigo-500 transition-colors">
              <span className="text-white font-bold text-sm">₹</span>
            </div>
            <span className="font-bold text-lg text-white tracking-tight">Finance<span className="text-indigo-400">Tracker</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden sm:flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/"
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/') ? 'bg-indigo-600/20 text-indigo-400' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/profile') ? 'bg-indigo-600/20 text-indigo-400' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
                >
                  Profile
                </Link>
                <div className="w-px h-5 bg-slate-700 mx-1" />
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800">
                  <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-xs font-bold text-white">
                    {user?.username?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm text-slate-300 font-medium">{user?.username}</span>
                </div>
                <button onClick={handleLogout} className="btn-danger text-sm">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/signin" className="btn-secondary text-sm">Sign In</Link>
                <Link to="/signup" className="btn-primary text-sm">Sign Up</Link>
              </>
            )}
          </div>

          {/* Mobile menu btn */}
          <button
            className="sm:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="sm:hidden border-t border-slate-700/50 bg-slate-900 px-4 py-3 flex flex-col gap-2 animate-fade-in">
          {isAuthenticated ? (
            <>
              <Link to="/" onClick={() => setMenuOpen(false)} className="px-4 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800">Dashboard</Link>
              <Link to="/profile" onClick={() => setMenuOpen(false)} className="px-4 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800">Profile</Link>
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="text-left px-4 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/20">Logout</button>
            </>
          ) : (
            <>
              <Link to="/signin" onClick={() => setMenuOpen(false)} className="px-4 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800">Sign In</Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)} className="px-4 py-2.5 rounded-lg text-sm text-indigo-400 hover:bg-indigo-900/20">Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
