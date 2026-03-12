import React, { useState } from 'react';
import { deleteTransaction } from '../services/api';

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export default function TransactionList({ transactions, filters, setFilters, onDelete }) {
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    setDeletingId(id);
    try {
      await deleteTransaction(id);
      onDelete?.();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="card">
      {/* Filters Header */}
      <div className="p-5 border-b border-slate-700/50">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center text-slate-300 text-sm">☰</span>
            Transactions
          </h2>
        </div>

        {/* Filter Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Type Filter */}
          <div>
            <label className="label text-xs">Type</label>
            <select
              className="input-field text-sm py-2"
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}
            >
              <option value="">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="label text-xs">From Date</label>
            <input
              type="date"
              className="input-field text-sm py-2"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value, page: 1 })}
            />
          </div>

          {/* End Date */}
          <div>
            <label className="label text-xs">To Date</label>
            <input
              type="date"
              className="input-field text-sm py-2"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value, page: 1 })}
            />
          </div>

          {/* Min Amount */}
          <div>
            <label className="label text-xs">Min ₹</label>
            <input
              type="number"
              className="input-field text-sm py-2"
              placeholder="0"
              value={filters.minAmount}
              onChange={(e) => setFilters({ ...filters, minAmount: e.target.value, page: 1 })}
            />
          </div>

          {/* Max Amount */}
          <div>
            <label className="label text-xs">Max ₹</label>
            <input
              type="number"
              className="input-field text-sm py-2"
              placeholder="∞"
              value={filters.maxAmount}
              onChange={(e) => setFilters({ ...filters, maxAmount: e.target.value, page: 1 })}
            />
          </div>

          {/* Sort */}
          <div>
            <label className="label text-xs">Sort By</label>
            <select
              className="input-field text-sm py-2"
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-');
                setFilters({ ...filters, sortBy, sortOrder, page: 1 });
              }}
            >
              <option value="date-desc">Date (Newest)</option>
              <option value="date-asc">Date (Oldest)</option>
              <option value="amount-desc">Amount (High)</option>
              <option value="amount-asc">Amount (Low)</option>
              <option value="type-asc">Type (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Clear filters */}
        {(filters.type || filters.startDate || filters.endDate || filters.minAmount || filters.maxAmount) && (
          <button
            onClick={() => setFilters({ type: '', startDate: '', endDate: '', minAmount: '', maxAmount: '', sortBy: 'date', sortOrder: 'desc', page: 1 })}
            className="mt-3 text-xs text-indigo-400 hover:text-indigo-300 underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-slate-500">
          <div className="text-5xl mb-3">📊</div>
          <p className="font-medium">No transactions found</p>
          <p className="text-sm mt-1">Add your first transaction above</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3">Type</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3">Description</th>
                  <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3">Amount</th>
                  <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3">Date</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-slate-700/20 transition-colors group">
                    <td className="px-5 py-4">
                      <span className={tx.type === 'income' ? 'badge-income' : 'badge-expense'}>
                        {tx.type === 'income' ? '↑' : '↓'} {tx.type}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-200 max-w-[200px] truncate">{tx.description}</td>
                    <td className={`px-5 py-4 text-right font-mono font-semibold ${tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </td>
                    <td className="px-5 py-4 text-right text-sm text-slate-400">{formatDate(tx.date)}</td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => handleDelete(tx._id)}
                        disabled={deletingId === tx._id}
                        className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all p-1.5 rounded-lg hover:bg-red-900/20"
                        title="Delete"
                      >
                        {deletingId === tx._id ? (
                          <span className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin inline-block" />
                        ) : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="sm:hidden divide-y divide-slate-700/30">
            {transactions.map((tx) => (
              <div key={tx._id} className="px-4 py-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                  {tx.type === 'income' ? '↑' : '↓'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">{tx.description}</p>
                  <p className="text-xs text-slate-500">{formatDate(tx.date)}</p>
                </div>
                <div className="text-right">
                  <p className={`font-mono font-semibold text-sm ${tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                  <button onClick={() => handleDelete(tx._id)} disabled={deletingId === tx._id} className="text-xs text-red-400/60 hover:text-red-400 mt-1">
                    delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
