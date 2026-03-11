import React from 'react';
import { motion } from 'motion/react';
import { 
  Code2, 
  ShieldCheck, 
  Cpu, 
  Rocket, 
  Target, 
  Mail, 
  Github, 
  Linkedin, 
  Globe,
  Terminal,
  Layers,
  Zap
} from 'lucide-react';
import { cn } from '../utils';

export default function About() {
  const techStack = [
    { name: 'Python Flask', category: 'Backend', icon: <Terminal className="w-4 h-4" /> },
    { name: 'SQLite', category: 'Database', icon: <Layers className="w-4 h-4" /> },
    { name: 'HTML5 & CSS3', category: 'Frontend', icon: <Globe className="w-4 h-4" /> },
    { name: 'JavaScript', category: 'Frontend', icon: <Code2 className="w-4 h-4" /> },
    { name: 'Chart.js', category: 'Analytics', icon: <Zap className="w-4 h-4" /> },
  ];

  const features = [
    'Secure user authentication (Register/Login)',
    'Add, Edit, Delete expenses',
    'Category-based filtering',
    'Monthly expense tracking',
    'Dashboard with summary insights',
    'Analytics with bar & pie charts',
    'Budget monitoring system'
  ];

  const securityMeasures = [
    'Session-based authentication',
    'Secure password hashing',
    'Parameterized database queries',
    'Robust input validation',
    'Protected API routes'
  ];

  const expertise = [
    { title: 'Programming', skills: 'Python, JavaScript, SQL' },
    { title: 'Backend', skills: 'Flask, REST API Design' },
    { title: 'Frontend', skills: 'HTML5, CSS3, JavaScript' },
    { title: 'Database', skills: 'SQLite, MySQL' },
    { title: 'Security', skills: 'Auth, SQLi Prevention, Session Mgmt' },
    { title: 'Tools', skills: 'Git, VS Code, Linux' }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative py-20 px-8 rounded-[40px] overflow-hidden bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 text-white shadow-2xl shadow-indigo-500/20">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
        <div className="relative z-10 text-center space-y-6">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-black tracking-tight"
          >
            Smart Expense Tracker
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl md:text-2xl text-white/80 font-light max-w-2xl mx-auto leading-relaxed"
          >
            A high-performance financial management solution engineered for security, precision, and actionable insights.
          </motion.p>
        </div>
      </section>

      {/* Section 1: About the Application */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="bg-white dark:bg-[#111] p-10 rounded-[32px] border border-black/5 dark:border-white/5 shadow-sm space-y-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-violet-500/10 rounded-xl flex items-center justify-center">
              <Cpu className="w-5 h-5 text-violet-500" />
            </div>
            <h2 className="text-2xl font-bold dark:text-white">Introduction</h2>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Smart Expense Tracker is a sophisticated Full Stack Web Application designed to empower users with complete control over their financial health. Built to solve the real-world challenge of fragmented spending data, it provides a centralized, secure environment for tracking assets and liabilities with surgical precision.
          </p>
          <div className="space-y-4">
            <h3 className="font-bold text-lg dark:text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-500" />
              Project Objective
            </h3>
            <ul className="grid grid-cols-1 gap-2 text-sm text-gray-500 dark:text-gray-400">
              <li className="flex items-start gap-2">• Strengthen backend development architecture</li>
              <li className="flex items-start gap-2">• Implement industry-standard secure coding practices</li>
              <li className="flex items-start gap-2">• Master complex database relational mapping</li>
              <li className="flex items-start gap-2">• Deliver a production-ready financial tool</li>
            </ul>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="bg-white dark:bg-[#111] p-10 rounded-[32px] border border-black/5 dark:border-white/5 shadow-sm space-y-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-blue-500" />
            </div>
            <h2 className="text-2xl font-bold dark:text-white">Security & Tech</h2>
          </div>
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-widest text-gray-400">Technology Stack</h3>
            <div className="flex flex-wrap gap-2">
              {techStack.map((tech) => (
                <div key={tech.name} className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-white/5 rounded-lg border border-black/5 dark:border-white/5 text-xs font-medium dark:text-white">
                  {tech.icon}
                  {tech.name}
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-widest text-gray-400">Security Implementation</h3>
            <div className="grid grid-cols-1 gap-2">
              {securityMeasures.map((measure) => (
                <div key={measure} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                  {measure}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Core Features & Future */}
      <section className="bg-white dark:bg-[#111] p-10 rounded-[32px] border border-black/5 dark:border-white/5 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold dark:text-white flex items-center gap-3">
              <Zap className="w-6 h-6 text-amber-500" />
              Core Features
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {features.map((feature) => (
                <div key={feature} className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-transparent hover:border-violet-500/20 transition-all">
                  <div className="w-2 h-2 bg-violet-500 rounded-full" />
                  <span className="text-sm font-medium dark:text-gray-300">{feature}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <h2 className="text-2xl font-bold dark:text-white flex items-center gap-3">
              <Rocket className="w-6 h-6 text-rose-500" />
              Future Enhancements
            </h2>
            <div className="space-y-4">
              {[
                { title: 'Cloud Integration', desc: 'Migration to scalable cloud database architectures.' },
                { title: 'AI Prediction', desc: 'Predictive spending analysis using machine learning.' },
                { title: 'Multi-User Dashboards', desc: 'Collaborative financial tracking for organizations.' },
                { title: 'Bank API Integration', desc: 'Real-time automated transaction synchronization.' }
              ].map((item) => (
                <div key={item.title} className="group">
                  <h4 className="font-bold text-sm dark:text-white group-hover:text-rose-500 transition-colors">{item.title}</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="pt-8 border-t border-black/5 dark:border-white/5">
              <p className="text-lg font-serif italic text-gray-600 dark:text-gray-400 leading-relaxed">
                "Our mission is to bridge the gap between financial data and financial freedom through secure, intelligent, and accessible engineering."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: About the Developer */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-bold dark:text-white tracking-tight">The Architect</h2>
          <div className="w-20 h-1 bg-violet-600 mx-auto rounded-full" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white dark:bg-[#111] p-10 rounded-[32px] border border-black/5 dark:border-white/5 shadow-sm"
            >
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-32 h-32 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-3xl flex items-center justify-center text-white text-4xl font-bold shadow-xl shadow-violet-500/20 shrink-0">
                  KV
                </div>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-3xl font-bold dark:text-white">Kulli Venkat Kamal</h3>
                    <p className="text-violet-600 font-semibold tracking-wide uppercase text-sm mt-1">Full Stack Web Developer | Backend Engineer</p>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    I am a disciplined Full Stack Engineer with a profound focus on backend architecture and secure system design. My development philosophy is rooted in the "Secure-by-Design" principle, ensuring that every line of code serves both functionality and integrity. With a problem-solving mindset and a commitment to continuous learning, I build scalable web systems that stand the test of professional scrutiny.
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white dark:bg-[#111] p-8 rounded-[32px] border border-black/5 dark:border-white/5 shadow-sm space-y-4"
              >
                <h4 className="font-bold text-lg dark:text-white flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-violet-500" />
                  Development Philosophy
                </h4>
                <ul className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />
                    Clean and maintainable codebases
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />
                    Secure-by-design architecture
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />
                    Performance-first optimization
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />
                    Continuous iterative learning
                  </li>
                </ul>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white dark:bg-[#111] p-8 rounded-[32px] border border-black/5 dark:border-white/5 shadow-sm space-y-4"
              >
                <h4 className="font-bold text-lg dark:text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-emerald-500" />
                  Professional Vision
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  To evolve into a leading Full Stack Engineer capable of architecting high-concurrency, secure web ecosystems. I am dedicated to mastering the intersection of backend efficiency and robust security protocols.
                </p>
                <div className="pt-4 border-t border-black/5 dark:border-white/5">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Personal Mission</p>
                  <p className="text-sm dark:text-white mt-1 font-medium">"To engineer digital solutions that prioritize user trust and system integrity above all else."</p>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white dark:bg-[#111] p-8 rounded-[32px] border border-black/5 dark:border-white/5 shadow-sm space-y-6"
            >
              <h4 className="font-bold text-lg dark:text-white">Technical Expertise</h4>
              <div className="space-y-4">
                {expertise.map((item) => (
                  <div key={item.title}>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">{item.title}</p>
                    <p className="text-sm font-medium dark:text-white">{item.skills}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-violet-600 p-8 rounded-[32px] text-white space-y-6 shadow-xl shadow-violet-600/20"
            >
              <h4 className="font-bold text-lg">Connect</h4>
              <div className="space-y-4">
                <a href="mailto:venkatkulli5@gmail.com" className="flex items-center gap-3 hover:translate-x-1 transition-transform">
                  <Mail className="w-5 h-5" />
                  <span className="text-sm font-medium">venkatkulli5@gmail.com</span>
                </a>
                <div className="flex items-center gap-4 pt-4">
                  <button className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors">
                    <Github className="w-5 h-5" />
                  </button>
                  <button className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors">
                    <Linkedin className="w-5 h-5" />
                  </button>
                  <button className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors">
                    <Globe className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>

            <div className="px-4 text-center">
              <p className="text-sm font-serif italic text-gray-400 leading-relaxed">
                "Discipline is the bridge between goals and accomplishment. In engineering, that bridge is built with secure and clean code."
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
