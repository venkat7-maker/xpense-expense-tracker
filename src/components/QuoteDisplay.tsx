import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Quote } from 'lucide-react';

const QUOTES = [
  { text: "The goal isn't more money. The goal is living life on your terms.", author: "Chris Brogan" },
  { text: "Financial freedom is available to those who learn about it and work for it.", author: "Robert Kiyosaki" },
  { text: "Do not save what is left after spending, but spend what is left after saving.", author: "Warren Buffett" },
  { text: "A big part of financial freedom is having your heart and mind free from worry about the what-ifs of life.", author: "Suze Orman" },
  { text: "The more you learn, the more you earn.", author: "Warren Buffett" },
  { text: "Investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
  { text: "Wealth consists not in having great possessions, but in having few wants.", author: "Epictetus" },
  { text: "It’s not how much money you make, but how much money you keep.", author: "Robert Kiyosaki" },
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { text: "Your talent determines what you can do. Your motivation determines how much you are willing to do.", author: "Lou Holtz" },
  { text: "Formal education will make you a living; self-education will make you a fortune.", author: "Jim Rohn" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
  { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Everything you've ever wanted is on the other side of fear.", author: "George Addair" },
  { text: "Opportunities don't happen. You create them.", author: "Chris Grosser" },
  { text: "Don't be afraid to give up the good to go for the great.", author: "John D. Rockefeller" },
  { text: "I find that the harder I work, the more luck I seem to have.", author: "Thomas Jefferson" },
  { text: "The starting point of all achievement is desire.", author: "Napoleon Hill" },
  { text: "If you want to achieve greatness stop asking for permission.", author: "Anonymous" },
  { text: "Things work out best for those who make the best of how things work out.", author: "John Wooden" },
  { text: "To be successful, you must accept all challenges that come your way.", author: "Mike Gafka" },
  { text: "The road to success and the road to failure are almost exactly the same.", author: "Colin R. Davis" },
  { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau" },
  { text: "Don't let the fear of losing be greater than the excitement of winning.", author: "Robert Kiyosaki" },
  { text: "If you are not willing to risk the usual, you will have to settle for the ordinary.", author: "Jim Rohn" },
  { text: "All our dreams can come true if we have the courage to pursue them.", author: "Walt Disney" }
];

export default function QuoteDisplay() {
  const [currentIndex, setCurrentIndex] = useState(() => {
    // Random initial quote
    return Math.floor(Math.random() * QUOTES.length);
  });

  const rotateQuote = useCallback(() => {
    setCurrentIndex((prevIndex) => {
      let nextIndex;
      do {
        nextIndex = Math.floor(Math.random() * QUOTES.length);
      } while (nextIndex === prevIndex); // Never repeat consecutively
      return nextIndex;
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(rotateQuote, 45000); // Rotate every 45 seconds
    return () => clearInterval(interval);
  }, [rotateQuote]);

  const quote = QUOTES[currentIndex];

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-violet-600/5 to-indigo-600/5 dark:from-violet-500/5 dark:to-indigo-500/5 border border-violet-500/10 dark:border-violet-500/20 rounded-3xl p-6 md:p-8">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Quote className="w-16 h-16 text-violet-600" />
      </div>
      
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.5 }}
          className="relative z-10"
        >
          <p className="text-lg md:text-xl font-medium text-gray-800 dark:text-gray-200 leading-relaxed italic">
            "{quote.text}"
          </p>
          <div className="mt-4 flex items-center gap-2">
            <div className="h-px w-8 bg-violet-500/30" />
            <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">
              {quote.author}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
