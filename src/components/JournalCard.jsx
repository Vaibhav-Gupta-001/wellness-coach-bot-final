import MoodBadge from './MoodBadge';
import { deleteJournalEntry } from '../utils/storage';

/**
 * JournalCard Component - Displays a single journal entry
 */
export default function JournalCard({ entry, onDelete }) {
  const date = new Date(entry.timestamp);
  const dateStr = date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  
  const timeStr = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  
  // Truncate text to 100 characters
  const snippet = entry.text.length > 100 
    ? entry.text.substring(0, 100) + '...' 
    : entry.text;
  
  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this entry?')) {
      deleteJournalEntry(entry.id);
      onDelete?.(entry.id);
    }
  };
  
  return (
    <div className="ref-tile hover:shadow-sm transition-all">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="micro-label">
            {dateStr} · {timeStr}
          </p>
        </div>
        <button
          onClick={handleDelete}
          className="text-slate-400 hover:text-red-600 transition-colors p-1 text-xs"
          aria-label="Delete entry"
        >
          ✕
        </button>
      </div>
      
      <div className="mb-3">
        <MoodBadge mood={entry.mood} size="sm" />
      </div>
      
      <div className="bg-[#fcfbf7] dark:bg-slate-900/50 border border-[#e7e2d6] dark:border-slate-700 rounded p-3 mb-3">
        <p className="text-slate-700 dark:text-slate-300 text-sm line-clamp-2">
          {snippet}
        </p>
      </div>
      
      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-500 dark:text-slate-400">
          Wellness: <span className="font-semibold text-[#0f4c46] dark:text-blue-300">{entry.wellnessScore}/100</span>
        </span>
        <span className="text-slate-400">
          {entry.text.split(/\s+/).length} words
        </span>
      </div>
    </div>
  );
}
