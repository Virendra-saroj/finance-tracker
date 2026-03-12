import React, { useEffect, useState, useCallback } from 'react';
import { getTransactions } from '../services/api';
import { useAuth } from '../context/AuthContext';
import TransactionForm from '../components/TransactionForm';
import TransactionList from '../components/TransactionList';
import Pagination from '../components/Pagination';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export default function Home() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 10 });
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [filters, setFilters] = useState({
    type: '', startDate: '', endDate: '', minAmount: '', maxAmount: '',
    sortBy: 'date', sortOrder: 'desc', page: 1,
  });
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await getTransactions(params);
      setTransactions(res.data.transactions);
      setPagination(res.data.pagination);
      setSummary(res.data.summary);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const handlePageChange = (p) => setFilters((f) => ({ ...f, page: p }));

  const chartData = {
    labels: ['Income', 'Expense'],
    datasets: [{
      data: [summary.totalIncome, summary.totalExpense],
      backgroundColor: ['rgba(16,185,129,0.8)', 'rgba(239,68,68,0.8)'],
      borderColor: ['rgba(16,185,129,1)', 'rgba(239,68,68,1)'],
      borderWidth: 2,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#94a3b8', font: { size: 12 } },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${formatCurrency(ctx.raw)}`,
        },
      },
    },
    cutout: '65%',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-bold text-white">
          Hello, <span className="text-indigo-400">{user?.username}</span> 👋
        </h1>
        <p className="text-slate-400 mt-1">Here's your financial overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 animate-slide-up">
        <div className="stat-card border-emerald-500/20">
          <div className="flex items-center gap-2 text-emerald-400">
            <span className="text-lg">↑</span>
            <span className="text-xs font-semibold uppercase tracking-wider">Total Income</span>
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">{formatCurrency(summary.totalIncome)}</div>
        </div>

        <div className="stat-card border-red-500/20">
          <div className="flex items-center gap-2 text-red-400">
            <span className="text-lg">↓</span>
            <span className="text-xs font-semibold uppercase tracking-wider">Total Expense</span>
          </div>
          <div className="text-2xl font-bold font-mono text-red-400">{formatCurrency(summary.totalExpense)}</div>
        </div>

        <div className={`stat-card ${summary.balance >= 0 ? 'border-indigo-500/20' : 'border-red-500/20'}`}>
          <div className={`flex items-center gap-2 ${summary.balance >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
            <span className="text-lg">⚖</span>
            <span className="text-xs font-semibold uppercase tracking-wider">Balance</span>
          </div>
          <div className={`text-2xl font-bold font-mono ${summary.balance >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
            {formatCurrency(summary.balance)}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="space-y-6">
          <TransactionForm onSuccess={() => setFilters((f) => ({ ...f, page: 1 }))} />

          {/* Chart */}
          {(summary.totalIncome > 0 || summary.totalExpense > 0) && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Income vs Expense</h3>
              <div className="h-48 relative">
                <Doughnut data={chartData} options={chartOptions} />
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-xs text-slate-500">Balance</p>
                  <p className={`font-mono font-bold text-sm ${summary.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {formatCurrency(summary.balance)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="card p-16 flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 text-slate-400">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm">Loading transactions...</p>
              </div>
            </div>
          ) : (
            <>
              <TransactionList
                transactions={transactions}
                filters={filters}
                setFilters={setFilters}
                onDelete={() => setFilters((f) => ({ ...f, page: 1 }))}
              />
              <Pagination pagination={pagination} onPageChange={handlePageChange} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
