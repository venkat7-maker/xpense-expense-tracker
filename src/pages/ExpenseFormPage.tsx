import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { Category, Expense } from '../types';
import { cn } from '../utils';
import { 
  ArrowLeft, 
  Loader2, 
  Save,
  Clock,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ExpenseFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  
  const [loading, setLoading] = useState(isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    category: 'Food' as Category,
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    is_recurring: false,
    recurring_frequency: 'monthly' as any
  });

  const categories: Category[] = [
    'Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 
    'Health', 'Housing', 'Utilities', 'Education', 'Travel', 
    'Personal Care', 'Gifts', 'Investment', 'Insurance', 'Other'
  ];

  useEffect(() => {
    if (isEditing) {
      loadExpense();
    }
  }, [id]);

  const loadExpense = async () => {
    try {
      const expense = await api.expenses.get(Number(id));
      
      if (expense) {
        setFormData({
          title: expense.title || '',
          category: (expense.category as Category) || 'Food',
          amount: (expense.amount || '').toString(),
          date: expense.date || new Date().toISOString().split('T')[0],
          description: expense.description || '',
          is_recurring: !!expense.is_recurring,
          recurring_frequency: expense.recurring_frequency || 'monthly'
        });
      } else {
        setErrorMessage('Expense not found');
      }
    } catch (err) {
      setErrorMessage('Failed to load expense details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(formData.amount);
    if (isNaN(amountNum)) {
      setErrorMessage('Please enter a valid amount');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const payload = { 
        ...formData, 
        amount: amountNum,
        recurring_frequency: formData.is_recurring ? formData.recurring_frequency : null
      };
      
      if (isEditing) {
        await api.expenses.update(Number(id), payload);
        setSuccessMessage('Expense updated successfully!');
      } else {
        await api.expenses.create(payload);
        setSuccessMessage('Expense added successfully!');
      }
      
      setTimeout(() => {
        navigate('/expenses');
      }, 1500);
    } catch (err: any) {
      setErrorMessage('Error saving expense: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-all dark:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight dark:text-white">
            {isEditing ? 'Edit Expense' : 'Add New Expense'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isEditing ? 'Update the details of your transaction.' : 'Log a new transaction to your records.'}
          </p>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-[#111] rounded-3xl border border-black/5 dark:border-white/5 shadow-sm p-6 sm:p-8"
      >
        <form onSubmit={handleSubmit} className="space-y-8">
          {successMessage && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center gap-3"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-medium">{successMessage}</span>
            </motion.div>
          )}

          {errorMessage && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">{errorMessage}</span>
            </motion.div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">Title</label>
              <input 
                type="text"
                required
                className="w-full px-5 py-3.5 bg-gray-50 dark:bg-white/5 border border-transparent rounded-2xl focus:bg-white dark:focus:bg-white/10 focus:border-violet-500/50 transition-all outline-none text-base dark:text-white"
                placeholder="e.g. Weekly Groceries"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">Amount</label>
              <div className="relative">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 font-medium">₹</span>
                <input 
                  type="number"
                  step="0.01"
                  required
                  className="w-full pl-10 pr-5 py-3.5 bg-gray-50 dark:bg-white/5 border border-transparent rounded-2xl focus:bg-white dark:focus:bg-white/10 focus:border-violet-500/50 transition-all outline-none text-base dark:text-white"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={e => setFormData({ ...formData, amount: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">Category</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFormData({ ...formData, category: c })}
                  className={cn(
                    "px-4 py-3 rounded-2xl text-xs font-bold transition-all border flex items-center justify-center gap-2",
                    formData.category === c
                      ? "bg-violet-600 border-violet-600 text-white shadow-lg shadow-violet-600/20 scale-[1.02]"
                      : "bg-white dark:bg-[#1a1a1a] border-black/5 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">Date</label>
              <input 
                type="date"
                required
                className="w-full px-5 py-3.5 bg-gray-50 dark:bg-white/5 border border-transparent rounded-2xl focus:bg-white dark:focus:bg-white/10 focus:border-violet-500/50 transition-all outline-none text-base dark:text-white"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div className="flex flex-col justify-end space-y-4">
              <div className="flex items-center gap-6 p-1">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className={cn(
                    "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                    formData.is_recurring 
                      ? "bg-violet-600 border-violet-600" 
                      : "border-gray-300 dark:border-white/10 group-hover:border-violet-500"
                  )}>
                    {formData.is_recurring && <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                  <input 
                    type="checkbox"
                    className="hidden"
                    checked={formData.is_recurring}
                    onChange={e => setFormData({ ...formData, is_recurring: e.target.checked })}
                  />
                  <span className="text-sm font-bold dark:text-white">Recurring Transaction</span>
                </label>
              </div>
              
              <AnimatePresence>
                {formData.is_recurring && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <select 
                      className="w-full px-4 py-3 bg-white dark:bg-[#1a1a1a] border border-black/5 dark:border-white/10 rounded-2xl focus:border-violet-500/50 transition-all outline-none text-sm dark:text-white"
                      value={formData.recurring_frequency}
                      onChange={e => setFormData({ ...formData, recurring_frequency: e.target.value as any })}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">Description (Optional)</label>
            <textarea 
              className="w-full px-5 py-4 bg-gray-50 dark:bg-white/5 border border-transparent rounded-2xl focus:bg-white dark:focus:bg-white/10 focus:border-violet-500/50 transition-all outline-none text-base dark:text-white resize-none h-32"
              placeholder="Add some notes about this expense..."
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button 
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 px-8 py-4 rounded-2xl border border-black/5 dark:border-white/10 text-base font-bold dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="flex-[2] bg-violet-600 text-white py-4 rounded-2xl font-bold hover:bg-violet-700 transition-all shadow-xl shadow-violet-600/20 flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  {isEditing ? 'Update Expense' : 'Save Expense'}
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
