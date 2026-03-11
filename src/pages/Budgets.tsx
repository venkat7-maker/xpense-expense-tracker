import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Budget, Category } from '../types';
import { formatCurrency, cn } from '../utils';
import { 
  Plus, 
  Trash2, 
  Loader2,
  Target,
  AlertCircle,
  TrendingUp,
  Wallet,
  Calendar,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BudgetWithSpent extends Budget {
  spent: number;
  remaining: number;
  percent: number;
}

export default function Budgets() {
  const [budgets, setBudgets] = useState<BudgetWithSpent[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [budgetToDelete, setBudgetToDelete] = useState<BudgetWithSpent | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [formData, setFormData] = useState({
    id: null as number | null,
    category: 'Food' as Category,
    limit_amount: '',
    month: new Date().toISOString().slice(0, 7)
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const categories: Category[] = [
    'Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 
    'Health', 'Housing', 'Utilities', 'Education', 'Travel', 
    'Personal Care', 'Gifts', 'Investment', 'Insurance', 'Other'
  ];

  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    loadBudgets();
  }, [selectedMonth]);

  const loadBudgets = async () => {
    setLoading(true);
    try {
      const data = await api.budgets.list(selectedMonth);
      // The API now returns { budgets: [], totalSpent: number, month: string }
      if (data && data.budgets) {
        setBudgets(data.budgets || []);
        setTotalSpent(data.totalSpent || 0);
      } else {
        setBudgets([]);
        setTotalSpent(0);
      }
    } catch (err: any) {
      console.error("Failed to load budgets:", err);
      setError('Failed to load budgets. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(formData.limit_amount);
    if (isNaN(amountNum) || amountNum < 0) {
      setError('Please enter a valid positive amount');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await api.budgets.set({
        category: formData.category,
        limit_amount: amountNum,
        month: formData.month
      });
      setIsModalOpen(false);
      setFormData({ id: null, category: 'Food', limit_amount: '', month: selectedMonth });
      loadBudgets();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (budget: BudgetWithSpent) => {
    setBudgetToDelete(budget);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!budgetToDelete) return;
    
    const id = budgetToDelete.id;
    console.log('Confirmed delete for budget ID:', id);
    
    setIsDeleteModalOpen(false);
    setDeletingId(id);
    
    try {
      await api.budgets.delete(id);
      console.log('Delete successful for budget ID:', id);
      
      // Optimistic update
      setBudgets(prev => prev.filter(b => b.id !== id));
      
      // Refresh to update total stats and sync with server
      await loadBudgets();
    } catch (err: any) {
      console.error('Delete request failed:', err);
      alert('Failed to delete budget: ' + (err.message || 'Unknown error'));
      // Re-load to ensure state is synced with server
      await loadBudgets();
    } finally {
      setDeletingId(null);
      setBudgetToDelete(null);
    }
  };

  const handleEdit = (budget: BudgetWithSpent) => {
    setFormData({
      id: budget.id,
      category: budget.category as Category,
      limit_amount: budget.limit_amount.toString(),
      month: budget.month
    });
    setIsModalOpen(true);
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit_amount, 0);
  const totalRemaining = totalBudget - totalSpent;
  const totalPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const getProgressColor = (percent: number) => {
    if (percent >= 100) return 'bg-rose-500';
    if (percent >= 80) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const getTextColor = (percent: number) => {
    if (percent >= 100) return 'text-rose-500';
    if (percent >= 80) return 'text-amber-500';
    return 'text-emerald-500';
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight dark:text-white">Monthly Budgets</h1>
          <p className="text-gray-500 mt-1">Plan your spending and track your progress.</p>
        </div>
        <div className="flex items-center gap-3">
          <input 
            type="month"
            className="px-4 py-2.5 bg-white dark:bg-[#111] border border-black/5 dark:border-white/5 rounded-xl outline-none focus:border-violet-500 transition-all dark:text-white"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setFormData({ id: null, category: 'Food', limit_amount: '', month: selectedMonth });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-violet-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-violet-700 transition-all shadow-lg shadow-violet-600/20"
          >
            <Plus className="w-4 h-4" />
            Set Budget
          </motion.button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 bg-violet-500/10 rounded-xl flex items-center justify-center">
              <Wallet className="w-5 h-5 text-violet-500" />
            </div>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Budget</span>
          </div>
          <h3 className="text-2xl font-bold dark:text-white">{formatCurrency(totalBudget)}</h3>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", totalPercent > 90 ? "bg-rose-500/10" : "bg-emerald-500/10")}>
              <TrendingUp className={cn("w-5 h-5", totalPercent > 90 ? "text-rose-500" : "text-emerald-500")} />
            </div>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Spent</span>
          </div>
          <h3 className={cn("text-2xl font-bold", totalPercent > 90 ? "text-rose-500" : "dark:text-white")}>
            {formatCurrency(totalSpent)}
          </h3>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", totalRemaining < 0 ? "bg-rose-500/10" : "bg-blue-500/10")}>
              <Calendar className={cn("w-5 h-5", totalRemaining < 0 ? "text-rose-500" : "text-blue-500")} />
            </div>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Remaining</span>
          </div>
          <h3 className={cn("text-2xl font-bold", totalRemaining < 0 ? "text-rose-500" : "dark:text-white")}>
            {formatCurrency(Math.max(0, totalRemaining))}
          </h3>
        </motion.div>
      </div>

      {/* Overall Progress */}
      {totalBudget > 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold dark:text-white">Overall Monthly Progress</h3>
            <span className={cn("font-bold", getTextColor(totalPercent))}>
              {totalPercent.toFixed(1)}%
            </span>
          </div>
          <div className="h-4 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(totalPercent, 100)}%` }}
              className={cn("h-full transition-all duration-500", getProgressColor(totalPercent))}
            />
          </div>
          {totalPercent > 100 && (
            <div className="mt-4 flex items-center gap-2 text-rose-500 text-sm font-medium">
              <AlertCircle className="w-4 h-4" />
              You have exceeded your total monthly budget by {formatCurrency(totalSpent - totalBudget)}
            </div>
          )}
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
          </div>
        ) : budgets.map((budget, i) => (
          <motion.div
            key={budget.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm group relative overflow-hidden hover-lift"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", getProgressColor(budget.percent).replace('bg-', 'bg-').concat('/10'))}>
                  <Target className={cn("w-5 h-5", getTextColor(budget.percent))} />
                </div>
                <div>
                  <h3 className="font-bold dark:text-white">{budget.category}</h3>
                  <p className="text-xs text-gray-500">{budget.month}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-100 transition-opacity">
                <button 
                  onClick={() => handleEdit(budget)}
                  className="p-2 text-gray-400 hover:text-violet-500 hover:bg-violet-50 dark:hover:bg-violet-500/10 rounded-lg transition-all"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDelete(budget)}
                  disabled={deletingId === budget.id}
                  className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-all disabled:opacity-50"
                >
                  {deletingId === budget.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Spent</span>
                <span className="font-bold dark:text-white">{formatCurrency(budget.spent)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Limit</span>
                <span className="font-bold dark:text-white">{formatCurrency(budget.limit_amount)}</span>
              </div>
              
              <div className="space-y-2">
                <div className="h-2 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(budget.percent, 100)}%` }}
                    className={cn("h-full transition-all duration-500", getProgressColor(budget.percent))}
                  />
                </div>
                <div className="flex justify-between items-center">
                  <span className={cn("text-[10px] font-bold uppercase tracking-wider", getTextColor(budget.percent))}>
                    {budget.percent.toFixed(0)}% Used
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium">
                    {budget.remaining >= 0 ? `${formatCurrency(budget.remaining)} left` : `${formatCurrency(Math.abs(budget.remaining))} over`}
                  </span>
                </div>
              </div>
            </div>

            {budget.percent >= 100 && (
              <div className="mt-4 p-2 bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 rounded-xl flex items-center gap-2 text-rose-600 dark:text-rose-400 text-[10px] font-bold uppercase tracking-wider">
                <AlertCircle className="w-3 h-3" />
                Budget Exceeded
              </div>
            )}
          </motion.div>
        ))}
        {!loading && budgets.length === 0 && (
          <div className="col-span-full bg-white dark:bg-[#111] p-12 rounded-3xl border border-dashed border-gray-200 dark:border-white/10 text-center">
            <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No budgets set for {selectedMonth}. Plan your spending to save more!</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white dark:bg-[#111] rounded-3xl shadow-2xl p-8"
            >
              <h2 className="text-2xl font-bold mb-6 dark:text-white">
                {formData.id ? 'Edit Budget' : 'Set Category Budget'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm">
                    {error}
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-gray-400">Category</label>
                  <select 
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#1a1a1a] border border-transparent rounded-xl focus:bg-white dark:focus:bg-[#222] focus:border-black/10 dark:focus:border-white/10 transition-all outline-none text-sm dark:text-white"
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
                    disabled={!!formData.id}
                  >
                    {categories.map(c => <option key={c} value={c} className="bg-white dark:bg-[#111] text-black dark:text-white">{c}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-gray-400">Monthly Limit</label>
                  <input 
                    type="number"
                    required
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-transparent rounded-xl focus:bg-white dark:focus:bg-white/10 focus:border-black/10 dark:focus:border-white/10 transition-all outline-none text-sm dark:text-white"
                    placeholder="0.00"
                    value={formData.limit_amount}
                    onChange={e => setFormData({ ...formData, limit_amount: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-gray-400">Month</label>
                  <input 
                    type="month"
                    required
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-transparent rounded-xl focus:bg-white dark:focus:bg-white/10 focus:border-black/10 dark:focus:border-white/10 transition-all outline-none text-sm dark:text-white"
                    value={formData.month}
                    onChange={e => setFormData({ ...formData, month: e.target.value })}
                    disabled={!!formData.id}
                  />
                </div>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-violet-600 text-white py-3 rounded-xl font-medium hover:bg-violet-700 transition-all shadow-lg shadow-violet-600/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Budget'}
                </button>
              </form>
            </motion.div>
          </div>
        )}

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
                <h3 className="text-xl font-bold dark:text-white mb-2">Remove Budget?</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  Are you sure you want to remove the <span className="font-semibold text-gray-900 dark:text-white">"{budgetToDelete?.category}"</span> budget for <span className="font-semibold text-gray-900 dark:text-white">{budgetToDelete?.month}</span>?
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
                    Remove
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
