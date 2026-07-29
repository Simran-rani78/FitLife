import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineCalendar, HiOutlineTrendingUp, HiOutlinePrinter } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import HealthSummary from '../components/HealthSummary';
import ChartWidget from '../components/ChartWidget';

const Dashboard = () => {
  const { user } = useAuth();
  const notify = useNotification();
  const [todayNutrition, setTodayNutrition] = useState({ calories: 0, protein: 0, fat: 0, carbs: 0 });
  const [latestProgress, setLatestProgress] = useState({ weight: 0, bmi: 0 });
  const [nutritionChart, setNutritionChart] = useState([]);
  const [workoutChart, setWorkoutChart] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const [nutritionRes, progressRes, nutritionSummary, workoutSummary] = await Promise.allSettled([
        api.get(`/nutrition/logs?date=${today}`),
        api.get('/progress?limit=1'),
        api.get('/nutrition/summary?days=7'),
        api.get('/workouts/summary?days=7')
      ]);

      if (nutritionRes.status === 'fulfilled') {
        setTodayNutrition(nutritionRes.value.data.totals || { calories: 0, protein: 0, fat: 0, carbs: 0 });
        setRecentLogs(nutritionRes.value.data.data?.slice(0, 5) || []);
      }

      if (progressRes.status === 'fulfilled' && progressRes.value.data.data?.length > 0) {
        const latest = progressRes.value.data.data[0];
        setLatestProgress({ weight: latest.weight, bmi: latest.bmi });
      }

      if (nutritionSummary.status === 'fulfilled') {
        setNutritionChart(nutritionSummary.value.data.data || []);
      }

      if (workoutSummary.status === 'fulfilled') {
        setWorkoutChart(workoutSummary.value.data.data || []);
      }
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const healthData = {
    calories: todayNutrition.calories,
    protein: todayNutrition.protein,
    weight: latestProgress.weight,
    bmi: latestProgress.bmi
  };

  const handleExportReport = () => {
    notify.success('Preparing Weekly Health & Progress Report for print/export...');
    setTimeout(() => {
      window.print();
    }, 600);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 px-4">
        <div className="container-custom">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="skeleton h-80 rounded-2xl" />
            <div className="skeleton h-80 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 bg-gray-50 dark:bg-surface-950">
      <div className="container-custom">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-gray-900 dark:text-white">
                Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0] || 'User'}</span> 👋
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2">
                <HiOutlineCalendar className="w-4 h-4" />
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-accent-600 dark:text-accent-400 bg-accent-50 dark:bg-accent-500/10 px-3.5 py-2 rounded-xl">
                <HiOutlineTrendingUp className="w-4 h-4" />
                <span>Keep going — you're on track!</span>
              </div>
              <button
                onClick={handleExportReport}
                className="btn-secondary !py-2 !px-3.5 text-xs font-medium inline-flex items-center gap-1.5 shadow-sm"
                title="Export or print Weekly Health Summary"
              >
                <HiOutlinePrinter className="w-4 h-4 text-primary-500" />
                <span>Export Report</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Health Summary Cards */}
        <div className="mb-8">
          <HealthSummary data={healthData} user={user} />
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {nutritionChart.length > 0 ? (
            <ChartWidget
              title="Calories This Week"
              data={nutritionChart}
              type="area"
              dataKeys={[
                { key: 'totalCalories', label: 'Calories' },
              ]}
              height={280}
            />
          ) : (
            <div className="glass-card flex flex-col items-center justify-center text-center p-8 min-h-[340px]">
              <div className="w-14 h-14 rounded-2xl bg-primary-500/10 dark:bg-primary-500/20 flex items-center justify-center mb-4 text-primary-500">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No Nutrition Logged Yet</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">
                Start logging your daily meals to unlock interactive weekly calorie and macronutrient graphs.
              </p>
              <Link to="/nutrition" className="btn-primary !py-2.5 !px-5 text-sm">
                Log Your First Meal
              </Link>
            </div>
          )}
          {workoutChart.length > 0 ? (
            <ChartWidget
              title="Workouts This Week"
              data={workoutChart}
              type="bar"
              dataKeys={[
                { key: 'workoutCount', label: 'Workouts' },
                { key: 'totalDuration', label: 'Duration (min)' }
              ]}
              height={280}
            />
          ) : (
            <div className="glass-card flex flex-col items-center justify-center text-center p-8 min-h-[340px]">
              <div className="w-14 h-14 rounded-2xl bg-accent-500/10 dark:bg-accent-500/20 flex items-center justify-center mb-4 text-accent-500">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No Workouts Logged Yet</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">
                Track your exercises and sets to see your training frequency and volume visualized here.
              </p>
              <Link to="/workout" className="btn-accent !py-2.5 !px-5 text-sm">
                Log Your First Workout
              </Link>
            </div>
          )}
        </div>

        {/* Daily Goal Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card"
        >
          <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white mb-6">Daily Goals</h3>
          <div className="space-y-5">
            <GoalBar
              label="Calories"
              current={todayNutrition.calories}
              goal={user?.goals?.dailyCalories || 2000}
              unit="kcal"
              color="from-amber-500 to-orange-500"
            />
            <GoalBar
              label="Protein"
              current={todayNutrition.protein}
              goal={user?.goals?.dailyProtein || 150}
              unit="g"
              color="from-primary-500 to-indigo-500"
            />
            <GoalBar
              label="Fat"
              current={todayNutrition.fat}
              goal={80}
              unit="g"
              color="from-red-400 to-rose-500"
            />
            <GoalBar
              label="Carbs"
              current={todayNutrition.carbs}
              goal={250}
              unit="g"
              color="from-accent-500 to-emerald-500"
            />
          </div>
        </motion.div>

        {/* Recent Meals */}
        {recentLogs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card mt-6"
          >
            <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white mb-4">Today's Meals</h3>
            <div className="space-y-3">
              {recentLogs.map((log, i) => (
                <div key={log._id || i} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-white/5 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white text-sm">{log.foodName}</p>
                    <p className="text-xs text-gray-400">{log.servingSize}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{log.calories} kcal</p>
                    <p className="text-xs text-gray-400">{log.protein}g protein</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

const GoalBar = ({ label, current, goal, unit, color }) => {
  const percentage = Math.min((current / goal) * 100, 100);
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {Math.round(current)} / {goal} {unit}
        </span>
      </div>
      <div className="w-full h-2.5 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1 }}
        />
      </div>
    </div>
  );
};

export default Dashboard;
