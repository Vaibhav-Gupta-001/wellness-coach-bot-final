import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Moon, Sun, Leaf } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Navbar Component - Navigation and theme toggle
 */
export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  
  // Load theme from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('wellness_theme') || 'light';
    const isDarkMode = stored === 'dark';
    setIsDark(isDarkMode);
    updateTheme(isDarkMode);
  }, []);
  
  const updateTheme = (dark) => {
    if (dark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('wellness_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('wellness_theme', 'light');
    }
  };
  
  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    updateTheme(newDark);
  };
  
  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Journal', path: '/journal' },
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Resources', path: '/resources' },
    { name: 'About', path: '/about' },
  ];
  
  return (
    <nav className="fixed top-0 left-0 right-0 bg-[#fcfbf7]/95 dark:bg-slate-900/95 backdrop-blur-md z-50
      border-b border-[#e0dbd0] dark:border-slate-700 border-t-[3px] border-t-[#0f4c46] dark:border-t-blue-400">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#1c2421] dark:text-slate-100
              hover:text-[#0f4c46] dark:hover:text-blue-300 transition-colors"
          >
            <span className="w-7 h-7 rounded-md bg-[#eaf2ec] dark:bg-blue-900/40 border border-[#c6dac9] dark:border-blue-700 flex items-center justify-center text-[#0f4c46] dark:text-blue-300">
              <Leaf size={16} />
            </span>
            <span>Wellness Coach</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="px-3.5 py-2 rounded-md text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300
                  hover:bg-[#faf8f2] dark:hover:bg-slate-800 hover:text-[#0f4c46] dark:hover:text-blue-300 transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </div>
          
          {/* Theme Toggle & Mobile Menu */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-md bg-[#faf8f2] dark:bg-slate-800 border border-[#e2ddd0] dark:border-slate-700
                hover:bg-[#f4f1ea] dark:hover:bg-slate-700 transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? (
                <Sun size={18} className="text-amber-400" />
              ) : (
                <Moon size={18} className="text-[#0f4c46]" />
              )}
            </button>
            
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              aria-label="Toggle menu"
            >
              {isOpen ? (
                <X size={24} className="text-slate-700 dark:text-slate-200" />
              ) : (
                <Menu size={24} className="text-slate-700 dark:text-slate-200" />
              )}
            </button>
          </div>
        </div>
        
        {/* Mobile Navigation */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden pb-4 border-t border-slate-200 dark:border-slate-700"
          >
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className="block px-4 py-3 rounded-lg text-slate-700 dark:text-slate-200
                  hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </motion.div>
        )}
      </div>
    </nav>
  );
}
