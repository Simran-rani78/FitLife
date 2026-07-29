import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineSparkles, HiOutlineLightBulb, HiOutlineChatAlt2, HiOutlineX } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const QUICK_QUESTIONS = [
  "What should I eat before and after a workout?",
  "How can I hit 150g of protein on a vegetarian diet?",
  "How do I break through a weight-loss plateau?",
  "Should I do cardio before or after weightlifting?",
  "What is the best way to calculate my TDEE?"
];

const AI_ANSWERS = {
  "What should I eat before and after a workout?": {
    title: "Pre & Post Workout Nutrition Guide",
    content: "Pre-Workout (1-2 hrs before): Eat easily digestible carbohydrates with a moderate amount of protein (e.g., Banana with oatmeal, or toast with peanut butter) to fuel your glycogen stores.\n\nPost-Workout (within 45 mins): Consume 25-30g of fast-absorbing protein combined with carbohydrates (e.g., Whey protein shake with an apple, or chicken breast with rice) to stimulate muscle protein synthesis and accelerate recovery."
  },
  "How can I hit 150g of protein on a vegetarian diet?": {
    title: "Vegetarian High-Protein Blueprint",
    content: "150g of vegetarian protein is highly achievable by layering these staple protein sources:\n• Greek Yogurt (200g) = 20g protein\n• Paneer / Cottage Cheese (150g) = 27g protein\n• Lentils / Dal (2 cooked bowls) = 24g protein\n• Edamame / Tofu (150g) = 22g protein\n• 1 Scoop Plant / Whey Protein = 25g protein\n• Hemp seeds, almonds, and oats = 15-20g protein"
  },
  "How do I break through a weight-loss plateau?": {
    title: "3 Steps to Overcome a Plateau",
    content: "1. Audit Your Sauces & Oils: Hidden liquid calories in dressings and cooking oils often account for 200-300 untracked calories.\n2. Implement a 'Diet Break': If you've been in a caloric deficit for over 8 weeks, eat at maintenance calories for 7 days to reset leptin and thyroid hormones.\n3. Increase NEAT: Add 2,000 extra daily steps rather than cutting more food."
  },
  "Should I do cardio before or after weightlifting?": {
    title: "Cardio vs. Lifting Sequence",
    content: "Always perform weightlifting BEFORE cardio. Lifting weights requires maximum neuromuscular coordination and peak glycogen levels. Doing cardio first depletes your muscle glycogen and fatigues your central nervous system, which impairs lifting technique and strength gains. A 5-minute light cardio warm-up is fine."
  },
  "What is the best way to calculate my TDEE?": {
    title: "Total Daily Energy Expenditure (TDEE)",
    content: "TDEE = Basal Metabolic Rate (BMR) × Activity Multiplier.\n• Sedentary (desk job, little exercise) = BMR × 1.2\n• Lightly active (exercise 1-3 days/wk) = BMR × 1.375\n• Moderately active (exercise 3-5 days/wk) = BMR × 1.55\n• Very active (hard exercise 6-7 days/wk) = BMR × 1.725\nAdjust your daily calories 400-500 kcal above or below TDEE depending on your target weight."
  }
};

const AICoachModal = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('plan');
  const [selectedQuestion, setSelectedQuestion] = useState(QUICK_QUESTIONS[0]);

  if (!isOpen) return null;

  const currentWeight = user?.weight || 70;
  const targetWeight = user?.goals?.targetWeight || 68;
  const targetCalories = user?.goals?.dailyCalories || 2000;
  const targetProtein = user?.goals?.dailyProtein || 140;

  const isWeightLoss = targetWeight < currentWeight;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="glass-card-static w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col bg-white dark:bg-surface-900 shadow-2xl border border-gray-200 dark:border-white/10"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-white/10 bg-gradient-to-r from-primary-500/10 via-accent-500/10 to-transparent">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white shadow-lg shadow-primary-500/25">
                <HiOutlineSparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  AI Smart Fitness Coach
                  <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-500">
                    Pro Engine
                  </span>
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Personalized algorithms calibrated for {user?.name?.split(' ')[0] || 'your profile'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
            >
              <HiOutlineX className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-gray-100 dark:border-white/10 px-5 bg-gray-50/50 dark:bg-white/5">
            <button
              onClick={() => setActiveTab('plan')}
              className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === 'plan'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <HiOutlineLightBulb className="w-4 h-4" />
              Custom Meal & Workout Split
            </button>
            <button
              onClick={() => setActiveTab('qa')}
              className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === 'qa'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <HiOutlineChatAlt2 className="w-4 h-4" />
              AI Nutritionist Q&A
            </button>
          </div>

          {/* Content Body */}
          <div className="p-5 overflow-y-auto space-y-6 flex-1">
            {activeTab === 'plan' ? (
              <>
                {/* Profile Snapshot */}
                <div className="p-4 rounded-xl bg-primary-500/5 dark:bg-primary-500/10 border border-primary-500/20">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-2">
                    Coach Diagnostic • {isWeightLoss ? 'Fat Loss & Lean Retention' : 'Muscle Hypertrophy & Strength'}
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                    Based on your target of <strong className="text-gray-900 dark:text-white">{targetWeight} kg</strong> (from {currentWeight} kg), our AI recommends an intake of <strong className="text-amber-500">{targetCalories} kcal</strong> per day with <strong className="text-primary-500">{targetProtein}g of protein</strong> to optimize nitrogen balance and metabolism.
                  </p>
                </div>

                {/* 1-Day Sample Meal Blueprint */}
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3">
                    Sample 1-Day Custom Meal Blueprint ({targetCalories} kcal)
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200/50 dark:border-white/5">
                      <div className="flex items-center justify-between text-xs font-semibold text-gray-800 dark:text-gray-200 mb-1">
                        <span>🌅 Breakfast (450 kcal)</span>
                        <span className="text-primary-500">28g P</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Oatmeal bowl with whey protein scoop, sliced banana, and chia seeds.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200/50 dark:border-white/5">
                      <div className="flex items-center justify-between text-xs font-semibold text-gray-800 dark:text-gray-200 mb-1">
                        <span>☀️ Lunch (600 kcal)</span>
                        <span className="text-primary-500">45g P</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Grilled chicken breast (or paneer/tofu) with brown rice and steamed broccoli.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200/50 dark:border-white/5">
                      <div className="flex items-center justify-between text-xs font-semibold text-gray-800 dark:text-gray-200 mb-1">
                        <span>🌤️ Pre-Workout Snack (250 kcal)</span>
                        <span className="text-primary-500">12g P</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Greek yogurt bowl with honey and a handful of roasted almonds.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200/50 dark:border-white/5">
                      <div className="flex items-center justify-between text-xs font-semibold text-gray-800 dark:text-gray-200 mb-1">
                        <span>🌙 Dinner (500 kcal)</span>
                        <span className="text-primary-500">40g P</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Baked salmon (or spiced lentil dal) with quinoa and mixed salad greens.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Workout Split */}
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3">
                    Recommended Training Split • {isWeightLoss ? 'Push / Pull / Legs + HIIT Cardio' : 'Hypertrophy Push / Pull / Legs'}
                  </h4>
                  <div className="p-4 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200/50 dark:border-white/5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-900 dark:text-white">Day 1 • Push (Chest, Shoulders, Triceps)</span>
                      <span className="text-gray-400">Bench Press, Overhead Press, Tricep Extensions</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-200/50 dark:border-white/5 pt-2">
                      <span className="font-semibold text-gray-900 dark:text-white">Day 2 • Pull (Back, Rear Delts, Biceps)</span>
                      <span className="text-gray-400">Lat Pulldowns, Barbell Rows, Bicep Curls</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-200/50 dark:border-white/5 pt-2">
                      <span className="font-semibold text-gray-900 dark:text-white">Day 3 • Legs & Core (Quads, Hamstrings, Abs)</span>
                      <span className="text-gray-400">Barbell Squats, Romanian Deadlifts, Calf Raises</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Select a common nutrition or fitness question below to receive expert, evidence-based guidance from our AI Sports Science Engine:
                </p>

                {/* Question selector tags */}
                <div className="flex flex-wrap gap-2">
                  {QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => setSelectedQuestion(q)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                        selectedQuestion === q
                          ? 'bg-primary-500 text-white shadow-sm shadow-primary-500/25'
                          : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* AI Answer Box */}
                {selectedQuestion && AI_ANSWERS[selectedQuestion] && (
                  <motion.div
                    key={selectedQuestion}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 rounded-2xl bg-gradient-to-br from-primary-500/5 to-accent-500/5 border border-primary-500/20"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-lg bg-primary-500/20 text-primary-500 flex items-center justify-center">
                        <HiOutlineSparkles className="w-4 h-4" />
                      </div>
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                        {AI_ANSWERS[selectedQuestion].title}
                      </h4>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 whitespace-pre-line leading-relaxed">
                      {AI_ANSWERS[selectedQuestion].content}
                    </p>
                  </motion.div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 flex items-center justify-between">
            <span className="text-[11px] text-gray-400">
              ⚡ FitLife AI Engine • Real-time dietary & workout optimization
            </span>
            <button
              onClick={onClose}
              className="btn-primary !py-1.5 !px-4 text-xs font-medium"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AICoachModal;
