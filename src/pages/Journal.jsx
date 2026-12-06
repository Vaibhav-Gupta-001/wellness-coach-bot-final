import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import MoodBadge from '../components/MoodBadge';
import SafetyAlert from '../components/SafetyAlert';
import ActivitySuggestion from '../components/ActivitySuggestion';
import WellnessScore from '../components/WellnessScore';
import { analyzeSentiment, analyzeMoodDetails, calculateWellnessScore } from '../utils/sentimentAnalysis';
import { detectSafetyRisk, getSafetyAlertContent } from '../utils/safetyDetection';
import { getSupportiveResponse, getActivitySuggestions } from '../utils/supportiveResponse';
import { saveJournalEntry } from '../utils/storage';

/**
 * Journal Page - Main journaling interface with mood detection
 */
export default function Journal() {
  const [text, setText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [savedBanner, setSavedBanner] = useState(false);
  const [showSafetyAlert, setShowSafetyAlert] = useState(false);
  const textareaRef = useRef(null);
  
  // Update word count
  useEffect(() => {
    const words = text.trim().split(/\s+/).filter((w) => w.length > 0);
    setWordCount(words.length);
  }, [text]);
  
  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 500) + 'px';
    }
  }, [text]);
  
  const handleAnalyze = async () => {
    if (text.trim().length === 0) {
      alert('Please write something first.');
      return;
    }
    
    setIsAnalyzing(true);
    
    // Simulate processing time for better UX
    setTimeout(() => {
      // Check for safety risks FIRST
      const hasSafetyRisk = detectSafetyRisk(text);
      
      if (hasSafetyRisk) {
        setShowSafetyAlert(true);
        setAnalysisResult({
          isSafetyRisk: true,
          safetyContent: getSafetyAlertContent(),
        });
        setIsAnalyzing(false);
        return;
      }
      
      // If safe, proceed with normal analysis
      const sentimentScores = analyzeSentiment(text);
      const { mood, confidence, matchedSignals, method } = analyzeMoodDetails(text, sentimentScores);
      const wellnessScore = calculateWellnessScore(sentimentScores.compound, mood);
      const supportiveResponse = getSupportiveResponse(mood);
      const activities = getActivitySuggestions(mood);
      
      setAnalysisResult({
        isSafetyRisk: false,
        mood,
        confidence,
        matchedSignals,
        method,
        sentimentScores,
        wellnessScore,
        supportiveResponse,
        activities,
      });
      
      setIsAnalyzing(false);
    }, 800);
  };
  
  const handleSaveEntry = () => {
    if (!analysisResult || analysisResult.isSafetyRisk) {
      alert('Cannot save this entry.');
      return;
    }
    
    const entry = saveJournalEntry({
      text,
      mood: analysisResult.mood,
      wellnessScore: analysisResult.wellnessScore,
      sentimentScores: analysisResult.sentimentScores,
    });
    
    if (entry) {
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3500);
      setText('');
      setAnalysisResult(null);
      setShowSafetyAlert(false);
    }
  };
  
  const handleNewEntry = () => {
    setText('');
    setAnalysisResult(null);
    setShowSafetyAlert(false);
  };
  
  return (
    <div className="pt-24 pb-16 px-4 min-h-screen paper-bg">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <p className="section-label mb-2">PRIVATE REFLECTION</p>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-slate-100 mb-2">
            Your Journal
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Write freely. Express yourself. Discover your emotions.
          </p>
        </motion.div>

        {savedBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 ref-tile-sage flex items-center gap-2.5 text-sm font-semibold"
          >
            <CheckCircle2 size={18} className="text-[#0f4c46] dark:text-blue-300 shrink-0" />
            <span>Entry saved to your journal! View trends anytime in the Dashboard.</span>
          </motion.div>
        )
        }
        
        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="space-y-6"
        >
          {!analysisResult ? (
            // Writing Mode
            <>
              {/* Text Area Card */}
              <div className="ref-card overflow-hidden">
                <div className="ref-card-header">
                  <span className="section-label">NEW ENTRY</span>
                  <span className="micro-label">{wordCount} WORDS</span>
                </div>
                <div className="p-5">
                  <textarea
                    ref={textareaRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Write your thoughts, feelings, and experiences here. Be honest and authentic. Everything stays private."
                    className="w-full px-4 py-4 text-slate-800 dark:text-slate-100
                      bg-[#faf8f2] dark:bg-slate-900/60 border border-[#e2ddd0] dark:border-slate-700
                      rounded-md resize-none focus:outline-none focus:border-[#0f4c46] dark:focus:border-blue-400
                      min-h-64 placeholder-slate-400 dark:placeholder-slate-500 transition-colors"
                  />
                </div>
              </div>
              
              {/* Info Bar */}
              <div className="flex justify-between items-center ref-tile-sage text-sm">
                <span>
                  <span className="font-semibold">{wordCount}</span> words
                </span>
                <span className="text-xs opacity-85">
                  All data saved locally in your browser
                </span>
              </div>
              
              {/* Analyze Button */}
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || text.trim().length === 0}
                className="w-full py-3.5 btn-primary disabled:opacity-50
                  disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent
                      rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Analyze My Entry
                  </>
                )}
              </button>
            </>
          ) : (
            // Results Mode
            <>
              {/* Safety Alert (if needed) */}
              {showSafetyAlert && analysisResult.isSafetyRisk && (
                <SafetyAlert content={analysisResult.safetyContent} />
              )}
              
              {/* Analysis Results (if safe) */}
              {!analysisResult.isSafetyRisk && (
                <>
                  {/* Mood Badge and Wellness Score */}
                  <div className="ref-card overflow-hidden">
                    <div className="ref-card-header">
                      <span className="section-label">ANALYSIS SUMMARY</span>
                      <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-[#eaf2ec] border border-[#c6dac9] text-[#164a37] dark:bg-blue-900/40 dark:border-blue-700 dark:text-blue-200">
                        Completed
                      </span>
                    </div>
                    <div className="p-5 grid md:grid-cols-3 gap-4">
                      {/* Mood Card */}
                      <div className="ref-tile text-center flex flex-col items-center justify-center">
                        <p className="micro-label mb-3">DETECTED MOOD</p>
                        <div className="flex justify-center mb-3">
                          <MoodBadge mood={analysisResult.mood} size="lg" />
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          Compound: {analysisResult.sentimentScores.compound.toFixed(2)}
                        </p>
                      </div>
                      
                      {/* Wellness Score Card */}
                      <div className="ref-tile flex flex-col items-center justify-center">
                        <p className="micro-label mb-3">WELLNESS SCORE</p>
                        <WellnessScore score={analysisResult.wellnessScore} size="lg" />
                      </div>

                      {/* Confidence Card */}
                      <div className={`flex flex-col items-center justify-center text-center ${
                        analysisResult.confidence === 'high' ? 'ref-tile-sage' : 'ref-tile-amber'
                      }`}>
                        <p className="micro-label mb-2 opacity-80">AI CONFIDENCE</p>
                        <div className="text-2xl font-bold uppercase tracking-wide mb-2">
                          {analysisResult.confidence}
                        </div>
                        <p className="text-xs opacity-85">
                          {analysisResult.method}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Explainable NLP Breakdown & Processing Pipeline */}
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* VADER Polarity & Signal Words */}
                    <div className="ref-card overflow-hidden">
                      <div className="ref-card-header">
                        <span className="section-label">NLP SENTIMENT BREAKDOWN</span>
                        <span className="micro-label">VADER MODEL</span>
                      </div>
                      <div className="p-5 space-y-4">
                        {[
                          { label: 'Positive Polarity', value: Math.round((analysisResult.sentimentScores.pos || 0) * 100), bar: 'bg-[#0f4c46]' },
                          { label: 'Neutral Polarity', value: Math.round((analysisResult.sentimentScores.neu || 0) * 100), bar: 'bg-[#8a8579]' },
                          { label: 'Negative Polarity', value: Math.round((analysisResult.sentimentScores.neg || 0) * 100), bar: 'bg-[#a87720]' },
                        ].map((item) => (
                          <div key={item.label}>
                            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              <span>{item.label}</span>
                              <span>{item.value}%</span>
                            </div>
                            <div className="w-full h-2 bg-[#e7e2d6] dark:bg-slate-700 rounded-full overflow-hidden">
                              <div className={`h-full ${item.bar} rounded-full`} style={{ width: `${item.value}%` }} />
                            </div>
                          </div>
                        ))}

                        <div className="pt-2 border-t border-[#e7e2d6] dark:border-slate-700">
                          <p className="micro-label mb-2">DETECTED EMOTION SIGNALS</p>
                          {analysisResult.matchedSignals.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {analysisResult.matchedSignals.map((sig) => (
                                <span
                                  key={sig}
                                  className="px-2 py-0.5 rounded text-xs font-medium bg-[#eaf2ec] border border-[#c6dac9] text-[#164a37] dark:bg-blue-900/40 dark:border-blue-700 dark:text-blue-200"
                                >
                                  {sig}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Classified via overall VADER sentence polarity
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* AI Processing Pipeline (Reference HISTORY style) */}
                    <div className="ref-card overflow-hidden">
                      <div className="ref-card-header">
                        <span className="section-label">AI PROCESSING PIPELINE</span>
                        <span className="micro-label">4 STEPS</span>
                      </div>
                      <div className="p-5 space-y-2.5">
                        {[
                          {
                            title: 'Input tokenized',
                            detail: `${wordCount} words normalized locally`,
                          },
                          {
                            title: 'Safety guardrail passed',
                            detail: 'Zero high-risk self-harm markers detected',
                          },
                          {
                            title: 'Emotion & polarity scored',
                            detail: `${analysisResult.mood} / confidence: ${analysisResult.confidence} / compound: ${analysisResult.sentimentScores.compound.toFixed(2)}`,
                          },
                          {
                            title: 'Supportive plan composed',
                            detail: `${analysisResult.activities.length} tailored coping actions selected`,
                          },
                        ].map((step) => (
                          <div key={step.title} className="ref-inset !p-3">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                              {step.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {step.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Supportive Response */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="ref-card overflow-hidden"
                  >
                    <div className="ref-card-header">
                      <span className="section-label">COACH RESPONSE</span>
                      <span className="micro-label">SUPPORTIVE GUIDANCE</span>
                    </div>
                    <div className="p-5">
                      <div className="ref-tile-sage">
                        <p className="text-base leading-relaxed">
                          {analysisResult.supportiveResponse}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                  
                  {/* Activity Suggestions */}
                  <div className="ref-card overflow-hidden">
                    <div className="ref-card-header">
                      <span className="section-label">SUGGESTED ACTIVITIES</span>
                      <span className="micro-label">{analysisResult.activities.length} RECOMMENDED</span>
                    </div>
                    <div className="p-5 space-y-3">
                      {analysisResult.activities.map((activity, idx) => (
                        <ActivitySuggestion
                          key={idx}
                          activity={activity}
                          index={idx}
                        />
                      ))}
                    </div>
                  </div>
                  
                  {/* Your Entry Preview */}
                  <div className="ref-card overflow-hidden">
                    <div className="ref-card-header">
                      <span className="section-label">YOUR ENTRY</span>
                      <span className="micro-label">{wordCount} WORDS</span>
                    </div>
                    <div className="p-5">
                      <div className="ref-inset max-h-36 overflow-y-auto">
                        <p className="text-slate-700 dark:text-slate-300 text-sm whitespace-pre-wrap">
                          {text}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
              
              {/* Action Buttons */}
              <div className="flex gap-4 flex-col sm:flex-row">
                <button
                  onClick={handleNewEntry}
                  className="flex-1 btn-secondary"
                >
                  ← New Entry
                </button>
                
                {!analysisResult.isSafetyRisk && (
                  <button
                    onClick={handleSaveEntry}
                    className="flex-1 btn-primary"
                  >
                    💾 Save Entry
                  </button>
                )}
              </div>
            </>
          )}
        </motion.div>
        
        {/* Privacy Notice */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-10 ref-tile-sage flex gap-4 items-start"
        >
          <AlertCircle className="text-[#0f4c46] dark:text-blue-300 flex-shrink-0 mt-0.5" size={20} />
          <div className="text-sm">
            <p className="font-semibold mb-1">Your Privacy is Protected</p>
            <p className="opacity-90">
              All your journal entries and analysis results are stored locally in your browser using localStorage.
              They never leave your device. No data is sent to servers or stored in the cloud.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
