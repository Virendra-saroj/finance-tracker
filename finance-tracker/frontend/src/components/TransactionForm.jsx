import React, { useState } from 'react';
import { addTransaction } from '../services/api';

export default function TransactionForm({ onSuccess }) {
  const [form, setForm] = useState({ type: 'income', description: '', amount: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.description.trim()) return setError('Description is required');
    if (!form.amount || parseFloat(form.amount) <= 0) return setError('Enter a valid amount');

    setLoading(true);
    try {
      await addTransaction(form);
      setForm({ type: 'income', description: '', amount: '' });
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-6 animate-slide-up">
      <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
        <span className="w-8 h-8 bg-indigo-600/20 rounded-lg flex items-center justify-center text-indigo-400">+</span>
        Add Transaction
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Toggle */}
        <div>
          <label className="label">Type</label>
          <div className="flex rounded-xl overflow-hidden border border-slate-700">
            {['income', 'expense'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setForm({ ...form, type: t })}
                className={`flex-1 py-2.5 text-sm font-semibold transition-all capitalize ${
                  form.type === t
                    ? t === 'income'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-red-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {t === 'income' ? '↑' : '↓'} {t}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="label">Description</label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g., Salary, Groceries..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            maxLength={200}
          />
        </div>

        {/* Amount */}
        <div>
          <label className="label">Amount</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-mono">₹</span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              className="input-field pl-8"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </div>
        </div>

        {error && (
          <div className="text-red-400 text-sm bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Adding...
            </span>
          ) : 'Add Transaction'}
        </button>
      </form>
    </div>
  );
}
