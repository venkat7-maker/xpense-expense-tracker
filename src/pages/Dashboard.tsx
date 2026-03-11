import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { AnalyticsSummary } from '../types';
import { formatCurrency, formatDate } from '../utils';
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  ArrowUpRight,
  Plus,
  Receipt,
  Trash2,
  Edit2,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import QuoteDisplay from '../components/QuoteDisplay';
import { Expense } from '../types';

export default function Dashboard() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);

  const fetchSummary = () => {
    setLoading(true);
    api.analytics.summary()
      .then(setSummary)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleDelete = (expense: Expense) => {
    setExpenseToDelete(expense);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!expenseToDelete) return;
    
    const id = expenseToDelete.id;
    console.log('Confirmed delete for expense from dashboard ID:', id);
    
    setIsDeleteModalOpen(false);
    setDeletingId(id);
    
    try {
      await api.expenses.delete(id);
      console.log('Delete successful for ID:', id);
      fetchSummary(); // Refresh summary to update stats and recent list
    } catch (err: any) {
      console.error('Delete request failed:', err);
      alert('Failed to delete expense: ' + (err.message || 'Unknown error'));
      fetchSummary();
    } finally {
      setDeletingId(null);
      setExpenseToDelete(null);
    }
  };

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {[1,2,3,4].map(i => <div key={i} className="h-32 bg-white dark:bg-[#111] rounded-3xl" />)}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 h-96 bg-white dark:bg-[#111] rounded-3xl" />
      <div className="h-96 bg-white dark:bg-[#111] rounded-3xl" />
    </div>
  </div>;

  const stats = [
    { 
      label: 'Total Expenses', 
      value: formatCurrency(summary?.total || 0), 
      icon: TrendingUp,
      color: 'text-violet-500',
      bg: 'bg-violet-500/10',
      glow: 'shadow-violet-500/20'
    },
    { 
      label: 'This Month', 
      value: formatCurrency(summary?.monthly || 0), 
      icon: TrendingDown,
      color: 'text-rose-500',
      bg: 'bg-rose-500/10',
      glow: 'shadow-rose-500/20'
    },
    { 
      label: 'Top Category', 
      value: summary?.topCategory?.category || 'N/A', 
      subValue: summary?.topCategory ? formatCurrency(summary.topCategory.amount) : '',
      icon: Receipt,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      glow: 'shadow-blue-500/20'
    },
    { 
      label: 'Budget Status', 
      value: summary?.budgetStatus?.length ? `${summary.budgetStatus.filter(b => b.percent > 90).length} Alerts` : 'Healthy', 
      icon: Clock,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
      glow: 'shadow-amber-500/20'
    },
  ];

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Food': 'bg-emerald-500/10 text-emerald-500',
      'Transport': 'bg-blue-500/10 text-blue-500',
      'Shopping': 'bg-rose-500/10 text-rose-500',
      'Bills': 'bg-amber-500/10 text-amber-500',
      'Entertainment': 'bg-violet-500/10 text-violet-500',
      'Health': 'bg-cyan-500/10 text-cyan-500',
      'Housing': 'bg-indigo-500/10 text-indigo-500',
      'Utilities': 'bg-orange-500/10 text-orange-500',
      'Education': 'bg-lime-500/10 text-lime-500',
      'Travel': 'bg-sky-500/10 text-sky-500',
      'Personal Care': 'bg-pink-500/10 text-pink-500',
      'Gifts': 'bg-yellow-500/10 text-yellow-500',
      'Investment': 'bg-teal-500/10 text-teal-500',
      'Insurance': 'bg-slate-500/10 text-slate-500',
    };
    return colors[category] || 'bg-gray-500/10 text-gray-500';
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight dark:text-white">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back to your financial overview.</p>
        </div>
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full sm:w-auto"
        >
          <Link 
            to="/expenses/add" 
            className="flex items-center justify-center gap-2 bg-violet-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-violet-700 transition-all shadow-lg shadow-violet-600/20"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </Link>
        </motion.div>
      </div>

      {/* Dynamic Quote System: Rotates every refresh and every 45s */}
      <QuoteDisplay />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm hover-lift group relative overflow-hidden"
          >
            <div className={`absolute -right-4 -top-4 w-20 h-20 ${stat.bg} rounded-full blur-2xl group-hover:opacity-100 opacity-0 transition-opacity duration-500`} />
            <div className={stat.bg + " w-10 h-10 rounded-xl flex items-center justify-center mb-4 shadow-sm " + stat.glow + " group-hover:scale-110 transition-transform duration-300"}>
              <stat.icon className={stat.color + " w-5 h-5"} />
            </div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{stat.label}</p>
            <h3 className="text-2xl font-bold mt-1 dark:text-white group-hover:text-violet-500 transition-colors">{stat.value}</h3>
            {stat.subValue && <p className="text-xs text-gray-400 mt-1">{stat.subValue}</p>}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-[#111] rounded-3xl border border-black/5 dark:border-white/5 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
          <div className="p-6 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
            <h3 className="font-bold dark:text-white">Recent Transactions</h3>
            <Link to="/expenses" className="text-sm text-violet-500 hover:text-violet-600 font-medium flex items-center gap-1">
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-black/5 dark:divide-white/5">
            {summary?.recent?.slice(0, 5).map((expense) => (
              <div key={expense.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center font-bold text-xs ${getCategoryColor(expense.category)}`}>
                    {expense.category[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium dark:text-white truncate">{expense.title}</p>
                    <p className="text-[10px] sm:text-xs text-gray-500 truncate">{formatDate(expense.date)} • {expense.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0 ml-2">
                  <p className="font-bold text-rose-500 text-sm sm:text-base">-{formatCurrency(expense.amount)}</p>
                  <div className="flex items-center gap-1">
                    <Link 
                      to={`/expenses/edit/${expense.id}`}
                      className="p-1.5 sm:p-2 text-gray-400 hover:text-violet-500 hover:bg-violet-50 dark:hover:bg-violet-500/10 rounded-lg transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Link>
                    <button 
                      onClick={() => handleDelete(expense)}
                      disabled={deletingId === expense.id}
                      className="p-1.5 sm:p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-all disabled:opacity-50"
                    >
                      {deletingId === expense.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {summary?.recent?.length === 0 && (
              <div className="p-12 text-center text-gray-500">
                No transactions yet. Start by adding one!
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-[#111] rounded-3xl border border-black/5 dark:border-white/5 shadow-sm p-6">
          <h3 className="font-bold mb-6 dark:text-white">Category Summary</h3>
          <div className="space-y-6">
            {summary?.categorySummary.map((cat, i) => {
              const colors = ['bg-violet-500', 'bg-emerald-500', 'bg-blue-500', 'bg-rose-500', 'bg-amber-500', 'bg-cyan-500'];
              const color = colors[i % colors.length];
              return (
                <div key={cat.category}>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="font-medium dark:text-white">{cat.category}</span>
                    <span className="text-gray-500">{formatCurrency(cat.amount)}</span>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((cat.amount / (summary.total || 1)) * 100, 100)}%` }}
                      className={`h-full ${color} rounded-full`}
                    />
                  </div>
                </div>
              );
            })}
            {summary?.categorySummary.length === 0 && (
              <div className="text-center text-gray-500 py-12">
                No data available.
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isDeleteModalOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDeleteModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-sm bg-white dark:bg-[#111] rounded-3xl border border-black/5 dark:border-white/5 shadow-2xl overflow-hidden p-6"
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-rose-50 dark:bg-rose-500/10 rounded-full flex items-center justify-center mb-4">
                  <Trash2 className="w-8 h-8 text-rose-500" />
                </div>
                <h3 className="text-xl font-bold dark:text-white mb-2">Delete Expense?</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  Are you sure you want to delete <span className="font-semibold text-gray-900 dark:text-white">"{expenseToDelete?.title}"</span>? This action cannot be undone.
                </p>
                <div className="grid grid-cols-2 gap-3 w-full">
                  <button 
                    onClick={() => setIsDeleteModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-black/5 dark:border-white/10 text-sm font-medium dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={confirmDelete}
                    className="px-4 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-medium hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
