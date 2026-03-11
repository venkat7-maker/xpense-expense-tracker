import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { AnalyticsSummary } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  Wallet, 
  Calendar, 
  PieChart as PieIcon, 
  ArrowUpRight, 
  ArrowDownRight, 
  Target, 
  Filter, 
  ChevronDown, 
  Sparkles, 
  ArrowRight, 
  Info, 
  Download 
} from 'lucide-react';
import { cn, formatCurrency } from '../utils';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const COLORS = [
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#f43f5e', // Rose
  '#f59e0b', // Amber
  '#8b5cf6', // Violet
  '#06b6d4', // Cyan
  '#ec4899', // Pink
  '#fb923c', // Orange
];

export default function Analytics() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<any>(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  // Month Comparison State
  const [compMonth1, setCompMonth1] = useState(new Date().toISOString().slice(0, 7));
  const [compMonth2, setCompMonth2] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().slice(0, 7);
  });
  const [compData, setCompData] = useState<any>(null);
  const [isComparing, setIsComparing] = useState(false);

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.analytics.summary(),
      api.analytics.insights(selectedYear)
    ]).then(([summaryData, insightsData]) => {
      setSummary(summaryData);
      setInsights(insightsData);
    }).finally(() => setLoading(false));
  }, [selectedYear]);

  const handleCompare = async () => {
    setIsComparing(true);
    try {
      // We'll use the budgets list API which already returns totalSpent for a month
      const [data1, data2] = await Promise.all([
        api.budgets.list(compMonth1),
        api.budgets.list(compMonth2)
      ]);
      setCompData({
        month1: { name: compMonth1, spent: data1.totalSpent },
        month2: { name: compMonth2, spent: data2.totalSpent },
        diff: data1.totalSpent - data2.totalSpent,
        percent: data2.totalSpent > 0 ? ((data1.totalSpent - data2.totalSpent) / data2.totalSpent) * 100 : 0
      });
    } catch (err) {
      console.error("Comparison failed", err);
    } finally {
      setIsComparing(false);
    }
  };

  if (loading) return (
    <div className="animate-pulse space-y-8">
      <div className="h-20 w-1/3 bg-gray-200 dark:bg-white/5 rounded-2xl" />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-white dark:bg-[#111] rounded-3xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-96 bg-white dark:bg-[#111] rounded-3xl" />
        <div className="h-96 bg-white dark:bg-[#111] rounded-3xl" />
      </div>
    </div>
  );

  const monthlyTrendData = insights?.monthlyData?.map((t: any) => ({
    month: new Date(t.month + '-01').toLocaleString('default', { month: 'short' }),
    amount: t.amount
  })) || [];

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight dark:text-white">Financial Analytics</h1>
          <p className="text-gray-500 mt-1">Deep dive into your spending patterns for {selectedYear}.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={async () => {
              const doc = new jsPDF();
              doc.setFontSize(20);
              doc.text('Financial Analytics Report', 14, 22);
              doc.setFontSize(11);
              doc.setTextColor(100);
              doc.text(`Year: ${selectedYear} | Generated on ${new Date().toLocaleDateString()}`, 14, 30);

              // Summary Section
              doc.setFontSize(14);
              doc.setTextColor(0);
              doc.text('Summary Statistics', 14, 45);
              
              const summaryData = [
                ['Average Monthly Spending', formatCurrency(insights?.avgMonthly || 0)],
                ['Weekly Average', formatCurrency(insights?.weeklyAverage || 0)],
                ['Highest Spending Month', `${insights?.highestMonth?.month || 'N/A'} (${formatCurrency(insights?.highestMonth?.amount || 0)})`],
                ['Lowest Spending Month', `${insights?.lowestMonth?.month || 'N/A'} (${formatCurrency(insights?.lowestMonth?.amount || 0)})`],
              ];

              autoTable(doc, {
                startY: 50,
                body: summaryData,
                theme: 'plain',
                styles: { fontSize: 10, cellPadding: 3 },
              });

              // Category Breakdown
              doc.text('Category Breakdown', 14, (doc as any).lastAutoTable.finalY + 15);
              
              const categoryTableData = insights?.categoryData?.map((c: any) => [
                c.category,
                formatCurrency(c.amount),
                `${((c.amount / (summary?.total || 1)) * 100).toFixed(1)}%`
              ]) || [];

              autoTable(doc, {
                startY: (doc as any).lastAutoTable.finalY + 20,
                head: [['Category', 'Total Amount', 'Percentage']],
                body: categoryTableData,
                theme: 'striped',
                headStyles: { fillColor: [124, 58, 237] },
              });

              doc.save(`analytics-report-${selectedYear}.pdf`);
            }}
            className="flex items-center gap-2 bg-white dark:bg-[#111] dark:text-white border border-black/5 dark:border-white/5 px-5 py-2.5 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-white/5 transition-all shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="pl-10 pr-8 py-2.5 bg-white dark:bg-[#111] border border-black/5 dark:border-white/5 rounded-xl outline-none focus:border-violet-500 transition-all dark:text-white appearance-none cursor-pointer font-medium"
            >
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </header>

      {/* Financial Insight Engine Card */}
      {insights?.textInsights && insights.textInsights.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-violet-600 to-indigo-700 p-8 rounded-[2rem] text-white shadow-xl shadow-violet-600/20 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <Sparkles className="w-32 h-32" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-md">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold tracking-tight">Financial Insight Engine</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.textInsights.map((insight: string, idx: number) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-start gap-3 bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10 hover:bg-white/15 transition-colors"
                >
                  <div className="w-5 h-5 mt-0.5 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <div className="w-1.5 h-1.5 bg-white rounded-full" />
                  </div>
                  <p className="text-sm font-medium leading-relaxed">{insight}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Insight Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm relative overflow-hidden group hover-lift"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl group-hover:bg-violet-500/20 transition-colors duration-500" />
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 bg-violet-500 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-110 transition-transform duration-300">
              <Wallet className="text-white w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Avg. Monthly</span>
          </div>
          <h3 className="text-2xl font-bold dark:text-white group-hover:text-violet-500 transition-colors">{formatCurrency(insights?.avgMonthly || 0)}</h3>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm relative overflow-hidden group hover-lift"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-colors duration-500" />
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform duration-300">
              <ArrowDownRight className="text-white w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Lowest Month</span>
          </div>
          <h3 className="text-2xl font-bold dark:text-white group-hover:text-emerald-500 transition-colors">
            {insights?.lowestMonth?.month ? new Date(insights.lowestMonth.month + '-01').toLocaleString('default', { month: 'short' }) : 'N/A'}
          </h3>
          <p className="text-xs text-gray-400 mt-1">{formatCurrency(insights?.lowestMonth?.amount || 0)}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm relative overflow-hidden group hover-lift"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl group-hover:bg-rose-500/20 transition-colors duration-500" />
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 bg-rose-500 rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/20 group-hover:scale-110 transition-transform duration-300">
              <ArrowUpRight className="text-white w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Highest Month</span>
          </div>
          <h3 className="text-2xl font-bold dark:text-white group-hover:text-rose-500 transition-colors">
            {insights?.highestMonth?.month ? new Date(insights.highestMonth.month + '-01').toLocaleString('default', { month: 'short' }) : 'N/A'}
          </h3>
          <p className="text-xs text-gray-400 mt-1">{formatCurrency(insights?.highestMonth?.amount || 0)}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm relative overflow-hidden group hover-lift"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-colors duration-500" />
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300">
              <TrendingUp className="text-white w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Weekly Avg</span>
          </div>
          <h3 className="text-2xl font-bold dark:text-white group-hover:text-blue-500 transition-colors">{formatCurrency(insights?.weeklyAverage || 0)}</h3>
        </motion.div>
      </div>

      {/* Month Comparison Tool */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-[#111] p-8 rounded-[2rem] border border-black/5 dark:border-white/5 shadow-sm"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
            <Calendar className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <h3 className="font-bold text-lg dark:text-white">Month Comparison</h3>
            <p className="text-sm text-gray-500">Compare spending between two specific months</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-end gap-6 mb-8">
          <div className="flex-1 space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Base Month</label>
            <input 
              type="month"
              value={compMonth1}
              onChange={(e) => setCompMonth1(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-white/5 border border-transparent rounded-2xl focus:bg-white dark:focus:bg-white/10 focus:border-blue-500 transition-all outline-none dark:text-white"
            />
          </div>
          <div className="hidden md:flex items-center justify-center h-12 text-gray-300">
            <ArrowRight className="w-6 h-6" />
          </div>
          <div className="flex-1 space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Compare With</label>
            <input 
              type="month"
              value={compMonth2}
              onChange={(e) => setCompMonth2(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-white/5 border border-transparent rounded-2xl focus:bg-white dark:focus:bg-white/10 focus:border-blue-500 transition-all outline-none dark:text-white"
            />
          </div>
          <button 
            onClick={handleCompare}
            disabled={isComparing}
            className="bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
          >
            {isComparing ? 'Comparing...' : 'Compare'}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {compData && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-gray-50 dark:bg-white/5 rounded-3xl border border-black/5 dark:border-white/5"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{compData.month1.name}</p>
                <p className="text-2xl font-bold dark:text-white">{formatCurrency(compData.month1.spent)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{compData.month2.name}</p>
                <p className="text-2xl font-bold dark:text-white">{formatCurrency(compData.month2.spent)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Difference</p>
                <div className="flex items-center gap-2">
                  <p className={cn("text-2xl font-bold", compData.diff > 0 ? "text-rose-500" : "text-emerald-500")}>
                    {compData.diff > 0 ? '+' : ''}{formatCurrency(compData.diff)}
                  </p>
                  <span className={cn("text-xs font-bold px-2 py-1 rounded-lg", compData.diff > 0 ? "bg-rose-500/10 text-rose-500" : "bg-emerald-500/10 text-emerald-500")}>
                    {compData.percent.toFixed(1)}%
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Spending Bar Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-bold text-lg dark:text-white">Monthly Spending</h3>
              <p className="text-sm text-gray-500">Total expenses per month in {selectedYear}</p>
            </div>
          </div>
          <div className="h-80 w-full">
            {monthlyTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#888' }} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#888' }} 
                    tickFormatter={(value) => `₹${value}`} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: 'none', 
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                      padding: '12px'
                    }}
                    formatter={(value: number) => [formatCurrency(value), 'Spent']}
                  />
                  <Bar dataKey="amount" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <Calendar className="w-12 h-12 mb-4 opacity-10" />
                <p>No data for {selectedYear}</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Monthly Trend Line Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-bold text-lg dark:text-white">Spending Trend</h3>
              <p className="text-sm text-gray-500">Growth pattern over the year</p>
            </div>
          </div>
          <div className="h-80 w-full">
            {monthlyTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrendData}>
                  <defs>
                    <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#888' }} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#888' }} 
                    tickFormatter={(value) => `₹${value}`} 
                  />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: 'none', 
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                      padding: '12px'
                    }}
                    formatter={(value: number) => [formatCurrency(value), 'Amount']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="#8b5cf6" 
                    strokeWidth={3} 
                    fillOpacity={1} 
                    fill="url(#colorTrend)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <TrendingUp className="w-12 h-12 mb-4 opacity-10" />
                <p>No trend data available</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Category Distribution (Yearly) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm"
        >
          <h3 className="font-bold text-lg mb-2 dark:text-white">Category Breakdown</h3>
          <p className="text-sm text-gray-500 mb-8">Yearly distribution for {selectedYear}</p>
          <div className="h-80">
            {insights?.categoryData?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={insights.categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="amount"
                    nameKey="category"
                    stroke="none"
                  >
                    {insights.categoryData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <PieIcon className="w-12 h-12 mb-4 opacity-10" />
                <p>No category data available</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Category Bar Chart (Yearly) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#111] p-6 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm"
        >
          <h3 className="font-bold text-lg mb-2 dark:text-white">Spending by Category</h3>
          <p className="text-sm text-gray-500 mb-8">Total amounts for {selectedYear}</p>
          <div className="h-80">
            {insights?.categoryData?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={insights.categoryData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eee" />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="category" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fontWeight: 500 }} 
                    width={80}
                  />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Bar dataKey="amount" radius={[0, 10, 10, 0]} barSize={32}>
                  {insights.categoryData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <Wallet className="w-12 h-12 mb-4 opacity-10" />
                <p>No category data available</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
