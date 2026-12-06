import { Link } from 'react-router-dom';
import { ArrowRight, Heart, TrendingUp, Lightbulb, BookOpen, Leaf } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Landing Page - Hero section, features, and call to action
 */
export default function Landing() {
  const features = [
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: 'Journal Safely',
      description: 'Write freely and express yourself in a secure, private space.',
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: 'Track Your Mood',
      description: 'Monitor your emotional patterns over time with visual insights.',
    },
    {
      icon: <Lightbulb className="w-8 h-8" />,
      title: 'AI Guidance',
      description: 'Get empathetic, supportive responses tailored to your mood.',
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: 'Wellness Tips',
      description: 'Discover coping strategies and mental health resources.',
    },
  ];
  
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };
  
  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="min-h-screen paper-bg flex items-center justify-center px-4 py-20">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-4xl mx-auto text-center"
        >
          {/* Main Heading */}
          <motion.div variants={itemVariants} className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#eaf2ec] border border-[#c6dac9] text-[#164a37] text-xs font-bold uppercase tracking-wider mb-6">
              <span className="w-2 h-2 bg-[#0f4c46] inline-block" />
              AI-Powered Mental Wellness
            </div>
            <div className="text-5xl md:text-6xl font-bold mb-4 text-slate-800 dark:text-slate-100">
              Your Wellness Journey
            </div>
            <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-4">
              AI-Powered Journaling for Mental Health &amp; Emotional Awareness
            </p>
          </motion.div>
          
          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed"
          >
            Wellness Coach Bot is your compassionate AI companion. Express yourself through journaling,
            discover your emotional patterns, and receive personalized, supportive guidance—all in a
            safe, private space. Your mental health journey starts here.
          </motion.p>
          
          {/* CTA Button */}
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              to="/journal"
              className="inline-flex items-center justify-center gap-2 btn-primary"
            >
              Start Journaling Now
              <ArrowRight size={18} />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center btn-secondary"
            >
              Learn More
            </a>
          </motion.div>
          
          {/* Hero Preview Card */}
          <motion.div
            variants={itemVariants}
            className="ref-card overflow-hidden text-left"
          >
            <div className="ref-card-header">
              <span className="section-label">SAFE &amp; PRIVATE WORKSPACE</span>
              <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-[#eaf2ec] border border-[#c6dac9] text-[#164a37]">
                Local Storage Only
              </span>
            </div>
            <div className="p-8 md:p-12 bg-[#faf8f2] dark:bg-slate-800/60 flex items-center justify-center">
              <div className="text-center max-w-lg">
                <div className="w-16 h-16 mx-auto mb-5 rounded-xl bg-[#eaf2ec] dark:bg-blue-900/40 border border-[#c6dac9] dark:border-blue-700 flex items-center justify-center text-[#0f4c46] dark:text-blue-300 shadow-sm">
                  <Leaf size={32} />
                </div>
                <p className="text-slate-700 dark:text-slate-200 font-semibold text-lg mb-2">
                  Your Safe Space for Emotional Wellness
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Write freely, track your mood trends, and get tailored coping strategies without your data ever leaving your browser.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>
      
      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-[#fcfbf7] dark:bg-slate-900 border-y border-[#e0dbd0] dark:border-slate-800">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <p className="section-label justify-center mb-3">CAPABILITIES</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-slate-100 mb-4">
              Features Built for Your Wellness
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Everything you need to understand yourself better and nurture your mental health.
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="ref-tile hover:shadow-md transition-all"
              >
                <div className="text-[#0f4c46] dark:text-blue-400 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* How It Works */}
      <section className="py-20 px-4 paper-bg">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <p className="section-label justify-center mb-3">WORKFLOW</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-slate-100 mb-4">
              How It Works
            </h2>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Write Your Journal Entry',
                description: 'Express yourself freely. Share your thoughts, feelings, and experiences.',
              },
              {
                step: '02',
                title: 'AI Analyzes Your Mood',
                description: 'Advanced sentiment analysis detects your emotional state and mood.',
              },
              {
                step: '03',
                title: 'Receive Support & Guidance',
                description: 'Get personalized, empathetic responses and coping strategies.',
              },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className="relative"
              >
                <div className="ref-card p-8 text-center h-full">
                  <div className="text-3xl font-bold text-[#0f4c46] dark:text-blue-400 mb-4">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    {item.description}
                  </p>
                </div>
                
                {idx < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-5 transform -translate-y-1/2">
                    <ArrowRight size={24} className="text-[#0f4c46] dark:text-blue-400" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-20 px-4 bg-[#fcfbf7] dark:bg-slate-900 border-t border-[#e0dbd0] dark:border-slate-800">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center bg-[#0f4c46] dark:bg-blue-800
            text-[#fcfbf7] rounded-lg p-12 border border-[#0b3d38] shadow-sm"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Begin Your Wellness Journey?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Start journaling today and discover the power of self-reflection combined with compassionate AI support.
          </p>
          <Link
            to="/journal"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#fcfbf7] text-[#0f4c46]
              font-bold rounded-md hover:bg-[#f4f1ea] transition-all"
          >
            Start Journaling
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
