import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import MoodBadge from '../components/MoodBadge';
import JournalCard from '../components/JournalCard';
import WellnessScore from '../components/WellnessScore';
import {
  getJournalEntries,
  getCurrentWellnessScore,
  getAverageWellnessScore,
  calculatePositiveStreak,
  getMoodStats,
  getEntriesLastDays,
  clearAllData,
  loadDemoEntries,
} from '../utils/storage';
import { getMoodColor } from '../utils/sentimentAnalysis';

/**
 * Dashboard Page - Analytics and mood tracking
 */
export default function Dashboard() {
  const [days, setDays] = useState(7);
  const [deletedId, setDeletedId] = useState(null);
  
  // Fetch all data
  const allEntries = useMemo(() => {
    return getJournalEntries();
  }, [deletedId]);
  
  const recentEntries = useMemo(() => {
    return getEntriesLastDays(days).sort((a, b) =>
      new Date(b.timestamp) - new Date(a.timestamp)
    );
  }, [days, deletedId]);
  
  const currentScore = useMemo(() => {
    return getCurrentWellnessScore();
  }, [allEntries]);
  
  const averageScore = useMemo(() => {
    return getAverageWellnessScore(days);
  }, [days, deletedId]);
  
  const positiveStreak = useMemo(() => {
    return calculatePositiveStreak();
  }, [allEntries]);
  
  const moodStats = useMemo(() => {
    return getMoodStats(days);
  }, [days, deletedId]);
  
  // Prepare chart data
  const moodChartData = useMemo(() => {
    return Object.entries(moodStats).map(([mood, count]) => ({
      name: mood.charAt(0).toUpperCase() + mood.slice(1),
      value: count,
      color: getMoodColor(mood),
    }));
  }, [moodStats]);
  
  const trendChartData = useMemo(() => {
    const entries = getEntriesLastDays(days);
    const grouped = {};
    
    entries.forEach((entry) => {
      const date = new Date(entry.timestamp).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(entry.wellnessScore);
    });
    
    return Object.entries(grouped)
      .map(([date, scores]) => ({
        date,
        average: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [days, deletedId]);
  
  const colorMap = {
    happy: '#FCD34D',
    neutral: '#93C5FD',
    sad: '#A5F3FC',
    anxious: '#FED7AA',
    stressed: '#FCA5A5',
    angry: '#F87171',
    lonely: '#C084FC',
    depressed: '#CBD5E1',
  };
  
  const handleDeleteEntry = (id) => {
    setDeletedId(id);
  };

  const handleResetAll = () => {
    if (window.confirm('Reset all previous journal entries and wellness readings? This cannot be undone.')) {
      clearAllData();
      setDeletedId(Date.now());
    }
  };

  const handleLoadDemo = () => {
    loadDemoEntries();
    setDeletedId(Date.now());
  };

  // Compute simple explainable AI pattern insight for the selected window
  const aiInsight = useMemo(() => {
    if (recentEntries.length === 0) {
      return null;
    }

    // recentEntries is sorted newest-first; reverse for chronological comparison
    const chronological = [...recentEntries].reverse();
    const mid = Math.max(1, Math.floor(chronological.length / 2));
    const earlier = chronological.slice(0, mid);
    const later = chronological.slice(mid);

    const avg = (arr) =>
      arr.length === 0
        ? 0
        : Math.round(arr.reduce((s, e) => s + (e.wellnessScore || 0), 0) / arr.length);

    const delta = later.length > 0 ? avg(later) - avg(earlier) : 0;
    const trendLabel =
      later.length === 0
        ? 'Baseline established'
        : delta > 3
          ? `Improving (+${delta} pts vs. earlier entries)`
          : delta < -3
            ? `Needs care (${delta} pts vs. earlier entries)`
            : 'Steady emotional baseline';

    const topMoodEntry = Object.entries(moodStats).sort((a, b) => b[1] - a[1])[0];
    const dominantMood = topMoodEntry ? topMoodEntry[0] : 'neutral';

    const focusMap = {
      happy: 'Savor & share positive moments to reinforce habits',
      neutral: 'Maintain steady daily check-ins and light mindfulness',
      anxious: 'Focus on 4-4-4-4 box breathing and grounding exercises',
      stressed: 'Prioritize short nature breaks and workload decompression',
      sad: 'Lean on supportive connections and gentle self-compassion',
      angry: 'Channel tension with physical movement or expressive writing',
      lonely: 'Reach out to a trusted friend or community space today',
      depressed: 'Use gentle movement and consider professional support',
    };

    return {
      trendLabel,
      dominantMood,
      dominantCount: topMoodEntry ? topMoodEntry[1] : 0,
      focus: focusMap[dominantMood] || focusMap.neutral,
    };
  }, [recentEntries, moodStats]);
  
  if (allEntries.length === 0) {
    return (
      <div className="pt-24 pb-16 px-4 min-h-screen paper-bg">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-slate-100 mb-2">
              Your Wellness Dashboard
            </h1>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="ref-card overflow-hidden"
          >
            <div className="ref-card-header">
              <span className="section-label">DASHBOARD STATUS</span>
              <span className="px-2.5 py-1 rounded text-xs font-semibold bg-[#fbf0d9] border border-[#e7d2a4] text-[#785000]">
                No entries yet
              </span>
            </div>
            <div className="p-12 text-center">
              <div className="text-5xl mb-4">📔</div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-3">
                No entries yet
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto">
                Start your journaling journey to see mood tracking, wellness insights, and emotional patterns.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <a
                  href="/journal"
                  className="inline-block btn-primary"
                >
                  Begin Journaling
                </a>
                <button
                  onClick={handleLoadDemo}
                  className="btn-secondary inline-flex items-center gap-2"
                >
                  <Sparkles size={16} />
                  Load Demo Data
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="pt-24 pb-16 px-4 min-h-screen paper-bg">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <p className="section-label mb-2">ANALYTICS &amp; OVERVIEW</p>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-slate-100">
              Wellness Dashboard
            </h1>
          </div>
          
          {/* Time Period Selector & Reset */}
          <div className="flex gap-2 flex-wrap items-center">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-all ${
                  days === d
                    ? 'bg-[#0f4c46] text-[#fcfbf7] shadow-sm'
                    : 'bg-[#fcfbf7] dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-[#e0dbd0] dark:border-slate-700 hover:bg-[#faf8f2] dark:hover:bg-slate-700'
                }`}
              >
                {d} Days
              </button>
            ))}
            <button
              onClick={handleLoadDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider
                bg-[#eaf2ec] dark:bg-blue-900/30 border border-[#c6dac9] dark:border-blue-700
                text-[#164a37] dark:text-blue-200 hover:bg-[#d8e8dc] dark:hover:bg-blue-900/50 transition-all"
              title="Seed sample journal entries for demo"
            >
              <Sparkles size={13} />
              Demo Data
            </button>
            <button
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider
                bg-[#fbf0d9] dark:bg-purple-900/30 border border-[#e7d2a4] dark:border-purple-700
                text-[#785000] dark:text-purple-200 hover:bg-[#f6e3ba] dark:hover:bg-purple-900/50 transition-all"
              title="Clear all saved journal entries and scores"
            >
              <RotateCcw size={13} />
              Reset All
            </button>
          </div>
        </motion.div>
        
        {/* Summary Card (Reference TICKET SUMMARY style) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="ref-card overflow-hidden"
        >
          <div className="ref-card-header">
            <span className="section-label">WELLNESS SUMMARY</span>
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-[#eaf2ec] border border-[#c6dac9] text-[#164a37] dark:bg-blue-900/40 dark:border-blue-700 dark:text-blue-200">
              {days}-Day Window
            </span>
          </div>
          
          <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Current Score */}
            <div className="ref-tile">
              <p className="micro-label mb-1.5">CURRENT SCORE</p>
              <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                {currentScore}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Latest entry
              </p>
            </div>
            
            {/* Average Score */}
            <div className="ref-tile-sage">
              <p className="micro-label !text-[#164a37]/80 dark:!text-blue-300 mb-1.5">{days}-DAY AVERAGE</p>
              <div className="text-2xl font-bold">
                {averageScore}
              </div>
              <p className="text-xs opacity-80 mt-1">
                Wellness trend
              </p>
            </div>
            
            {/* Total Entries */}
            <div className="ref-tile">
              <p className="micro-label mb-1.5">TOTAL ENTRIES</p>
              <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                {allEntries.length}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                All time
              </p>
            </div>
            
            {/* Positive Streak */}
            <div className="ref-tile-amber">
              <p className="micro-label !text-[#785000]/80 dark:!text-purple-300 mb-1.5">POSITIVE STREAK</p>
              <div className="text-2xl font-bold">
                {positiveStreak} {positiveStreak === 1 ? 'day' : 'days'}
              </div>
              <p className="text-xs opacity-80 mt-1">
                Consecutive streak
              </p>
            </div>
          </div>
        </motion.div>

        {/* AI Wellness Insight */}
        {aiInsight && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="ref-card overflow-hidden"
          >
            <div className="ref-card-header">
              <span className="section-label">AI WELLNESS INSIGHT</span>
              <span className="micro-label">PATTERN SUMMARY · {days}D</span>
            </div>
            <div className="p-5 grid md:grid-cols-3 gap-4">
              <div className="ref-inset">
                <p className="micro-label mb-1">TREND DIRECTION</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {aiInsight.trendLabel}
                </p>
              </div>
              <div className="ref-inset">
                <p className="micro-label mb-1">DOMINANT MOOD</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 capitalize">
                  {aiInsight.dominantMood} ({aiInsight.dominantCount} {aiInsight.dominantCount === 1 ? 'entry' : 'entries'})
                </p>
              </div>
              <div className="ref-tile-sage !p-4">
                <p className="micro-label !text-[#164a37]/80 dark:!text-blue-300 mb-1">RECOMMENDED FOCUS</p>
                <p className="text-xs font-medium leading-relaxed">
                  {aiInsight.focus}
                </p>
              </div>
            </div>
          </motion.div>
        )}
        
        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Wellness Trend */}
          {trendChartData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="ref-card overflow-hidden"
            >
              <div className="ref-card-header">
                <span className="section-label">WELLNESS TREND</span>
                <span className="micro-label">SCORE 0–100</span>
              </div>
              <div className="p-5">
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={trendChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2ddd0" />
                    <XAxis dataKey="date" stroke="#656b67" fontSize={12} />
                    <YAxis stroke="#656b67" domain={[0, 100]} fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fcfbf7',
                        border: '1px solid #d0c9b8',
                        borderRadius: '6px',
                        color: '#1c2421',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="average"
                      stroke="#0f4c46"
                      strokeWidth={2.5}
                      dot={{ fill: '#0f4c46', r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}
          
          {/* Mood Distribution */}
          {moodChartData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="ref-card overflow-hidden"
            >
              <div className="ref-card-header">
                <span className="section-label">MOOD DISTRIBUTION</span>
                <span className="micro-label">{days} DAYS</span>
              </div>
              <div className="p-5">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={moodChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={95}
                      fill="#0f4c46"
                      dataKey="value"
                    >
                      {moodChartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={Object.values(colorMap)[index % Object.values(colorMap).length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}
        </div>
        
        {/* Recent Entries */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="ref-card overflow-hidden"
        >
          <div className="ref-card-header">
            <span className="section-label">RECENT ENTRIES</span>
            <span className="micro-label">{recentEntries.length} ITEMS</span>
          </div>
          
          <div className="p-5">
            {recentEntries.length === 0 ? (
              <div className="ref-inset text-center py-8">
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  No entries in the selected period
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {recentEntries.map((entry, idx) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * idx }}
                  >
                    <JournalCard entry={entry} onDelete={handleDeleteEntry} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
