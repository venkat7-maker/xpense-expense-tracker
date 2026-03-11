import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { Expense, Category } from '../types';
import { formatCurrency, formatDate, cn } from '../utils';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit2, 
  Download,
  FileText,
  Loader2,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Expenses() {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState('date');
  const [order, setOrder] = useState('DESC');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const [errorMessage, setErrorMessage] = useState('');

  const categories: Category[] = [
    'Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 
    'Health', 'Housing', 'Utilities', 'Education', 'Travel', 
    'Personal Care', 'Gifts', 'Investment', 'Insurance', 'Other'
  ];

  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    loadExpenses();
  }, [page, search, filterCategory, sortBy, order]);

  const loadExpenses = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 10,
        search,
        sortBy,
        order,
      };
      if (filterCategory !== 'All') params.category = filterCategory;
      
      const data = await api.expenses.list(params);
      setExpenses(data.expenses || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err: any) {
      console.error('Failed to load expenses:', err);
      setErrorMessage('Failed to load expenses. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (expense: Expense) => {
    setExpenseToDelete(expense);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!expenseToDelete) return;
    
    const id = expenseToDelete.id;
    setIsDeleteModalOpen(false);
    setDeletingId(id);
    
    try {
      await api.expenses.delete(id);
      setExpenses(prev => prev.filter(e => e.id !== id));
      
      if (expenses.length === 1 && page > 1) {
        setPage(p => p - 1);
      } else {
        await loadExpenses();
      }
    } catch (err: any) {
      console.error('Delete request failed:', err);
      alert('Failed to delete expense: ' + (err.message || 'Unknown error'));
      await loadExpenses();
    } finally {
      setDeletingId(null);
      setExpenseToDelete(null);
    }
  };

  const handleEdit = (expense: Expense) => {
    navigate(`/expenses/edit/${expense.id}`);
  };

  const exportToCSV = async () => {
    try {
      const blob = await api.expenses.export();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'expenses.csv';
      a.click();
    } catch (err: any) {
      console.error('Export failed', err);
      alert(err.message || 'Export failed');
    }
  };

  const exportToPDF = async () => {
    try {
      // Fetch all expenses for export (not just current page)
      const data = await api.expenses.list({ limit: 10000 });
      const allExpenses = data.expenses;

      const doc = new jsPDF();
      
      // Add title
      doc.setFontSize(20);
      doc.text('Expense Report', 14, 22);
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on ${new Date().toLocaleDateString()}`, 14, 30);
      
      // Prepare table data
      const tableData = allExpenses.map(e => [
        formatDate(e.date),
        e.title,
        e.category,
        formatCurrency(e.amount)
      ]);

      autoTable(doc, {
        startY: 40,
        head: [['Date', 'Title', 'Category', 'Amount']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [124, 58, 237] }, // Violet-600
        styles: { fontSize: 9 },
      });

      doc.save('expenses-report.pdf');
    } catch (err) {
      console.error('PDF Export failed', err);
      alert('Failed to generate PDF report');
    }
  };

  const filteredExpenses = expenses.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase()) || 
                          e.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === 'All' || e.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight dark:text-white">Expenses</h1>
          <p className="text-gray-500 mt-1">Manage and track your daily spending.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={exportToCSV}
            title="Export to CSV"
            className="flex items-center gap-2 bg-white dark:bg-[#111] dark:text-white border border-black/5 dark:border-white/5 px-4 py-2.5 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-white/5 transition-all shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">CSV</span>
          </button>
          <button 
            onClick={exportToPDF}
            title="Export to PDF"
            className="flex items-center gap-2 bg-white dark:bg-[#111] dark:text-white border border-black/5 dark:border-white/5 px-4 py-2.5 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-white/5 transition-all shadow-sm"
          >
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">PDF</span>
          </button>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/expenses/add')}
            className="flex items-center gap-2 bg-violet-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-violet-700 transition-all shadow-lg shadow-violet-600/20"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </motion.button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Search expenses..."
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#111] border border-black/5 dark:border-white/5 rounded-2xl outline-none focus:border-black/10 dark:focus:border-white/10 transition-all dark:text-white"
            value={search}
            onChange={e => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select 
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#111] border border-black/5 dark:border-white/5 rounded-2xl outline-none focus:border-black/10 dark:focus:border-white/10 appearance-none transition-all dark:text-white"
            value={filterCategory}
            onChange={e => {
              setFilterCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="relative">
          <select 
            className="w-full px-4 py-3 bg-white dark:bg-[#111] border border-black/5 dark:border-white/5 rounded-2xl outline-none focus:border-black/10 dark:focus:border-white/10 appearance-none transition-all dark:text-white"
            value={`${sortBy}-${order}`}
            onChange={e => {
              const [newSortBy, newOrder] = e.target.value.split('-');
              setSortBy(newSortBy);
              setOrder(newOrder);
              setPage(1);
            }}
          >
            <option value="date-DESC">Newest First</option>
            <option value="date-ASC">Oldest First</option>
            <option value="amount-DESC">Highest Amount</option>
            <option value="amount-ASC">Lowest Amount</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-[#111] rounded-3xl border border-black/5 dark:border-white/5 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-black/5 dark:border-white/5 text-xs font-semibold uppercase tracking-wider text-gray-400">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4 hidden sm:table-cell">Category</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-300" />
                  </td>
                </tr>
              ) : expenses.map((expense, index) => (
                <motion.tr 
                  key={expense.id} 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group"
                >
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">{formatDate(expense.date)}</td>
                  <td className="px-6 py-4 text-sm font-medium dark:text-white">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <span className="truncate max-w-[120px] sm:max-w-none">{expense.title}</span>
                      <div className="flex items-center gap-1">
                        {expense.is_recurring && (
                          <span className="p-1 bg-violet-100 dark:bg-violet-500/10 text-violet-600 rounded-md" title={`Recurring: ${expense.recurring_frequency}`}>
                            <Clock className="w-3 h-3" />
                          </span>
                        )}
                        <span className="sm:hidden px-2 py-0.5 bg-gray-100 dark:bg-white/5 text-[8px] rounded-full text-gray-500 uppercase font-bold">
                          {expense.category}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      expense.category === 'Food' && "bg-emerald-500/10 text-emerald-500",
                      expense.category === 'Transport' && "bg-blue-500/10 text-blue-500",
                      expense.category === 'Shopping' && "bg-rose-500/10 text-rose-500",
                      expense.category === 'Bills' && "bg-amber-500/10 text-amber-500",
                      expense.category === 'Entertainment' && "bg-violet-500/10 text-violet-500",
                      expense.category === 'Health' && "bg-cyan-500/10 text-cyan-500",
                      expense.category === 'Housing' && "bg-indigo-500/10 text-indigo-500",
                      expense.category === 'Utilities' && "bg-orange-500/10 text-orange-500",
                      expense.category === 'Education' && "bg-lime-500/10 text-lime-500",
                      expense.category === 'Travel' && "bg-sky-500/10 text-sky-500",
                      expense.category === 'Personal Care' && "bg-pink-500/10 text-pink-500",
                      expense.category === 'Gifts' && "bg-yellow-500/10 text-yellow-500",
                      expense.category === 'Investment' && "bg-teal-500/10 text-teal-500",
                      expense.category === 'Insurance' && "bg-slate-500/10 text-slate-500",
                      expense.category === 'Other' && "bg-gray-500/10 text-gray-500"
                    )}>
                      {expense.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-red-500">-{formatCurrency(expense.amount)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleEdit(expense)}
                        className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-gray-400 hover:text-black dark:hover:text-white transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(expense)}
                        disabled={deletingId === expense.id}
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-500 transition-all disabled:opacity-50"
                      >
                        {deletingId === expense.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {!loading && filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No expenses found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button 
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="px-4 py-2 text-sm font-medium bg-white dark:bg-[#111] border border-black/5 dark:border-white/5 rounded-xl hover:bg-gray-50 disabled:opacity-50 dark:text-white"
              >
                Previous
              </button>
              <button 
                disabled={page === totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="px-4 py-2 text-sm font-medium bg-white dark:bg-[#111] border border-black/5 dark:border-white/5 rounded-xl hover:bg-gray-50 disabled:opacity-50 dark:text-white"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      <AnimatePresence>
        {isDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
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
