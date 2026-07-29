import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineSearch, HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi';
import api from '../services/api';
import { useNotification } from '../context/NotificationContext';
import NutritionCard from '../components/NutritionCard';
import VoiceLogButton from '../components/VoiceLogButton';
import useFetchNutrition from '../hooks/useFetchNutrition';

const POPULAR_FOODS = [
  { category: 'High Protein', label: 'Chicken Breast (Cooked, 100g)', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { category: 'High Protein', label: 'Whey Protein Shake (1 scoop)', calories: 120, protein: 24, carbs: 3, fat: 1.5 },
  { category: 'High Protein', label: 'Boiled Egg (Large)', calories: 72, protein: 6.3, carbs: 0.6, fat: 4.8 },
  { category: 'High Protein', label: 'Greek Yogurt (100g)', calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  { category: 'High Protein', label: 'Grilled Salmon (100g)', calories: 206, protein: 22, carbs: 0, fat: 13 },
  { category: 'Breakfast Classics', label: 'Oatmeal Bowl (1 cup cooked)', calories: 158, protein: 6, carbs: 27, fat: 3.2 },
  { category: 'Breakfast Classics', label: 'Whole Wheat Toast (1 slice)', calories: 80, protein: 4, carbs: 14, fat: 1 },
  { category: 'Breakfast Classics', label: 'Banana (Medium)', calories: 105, protein: 1.3, carbs: 27, fat: 0.3 },
  { category: 'Breakfast Classics', label: 'Avocado Toast', calories: 195, protein: 5, carbs: 18, fat: 12 },
  { category: 'Everyday Meals', label: 'Brown Rice (1 cup cooked)', calories: 216, protein: 5, carbs: 45, fat: 1.8 },
  { category: 'Everyday Meals', label: 'Lentil Dal / Soup (1 bowl)', calories: 180, protein: 12, carbs: 28, fat: 3 },
  { category: 'Everyday Meals', label: 'Grilled Paneer / Tofu (100g)', calories: 265, protein: 18, carbs: 3, fat: 20 },
  { category: 'Everyday Snacks', label: 'Almonds (1 handful / 30g)', calories: 164, protein: 6, carbs: 6, fat: 14 },
  { category: 'Everyday Snacks', label: 'Apple (Medium)', calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
];

const POPULAR_CATEGORIES = ['High Protein', 'Breakfast Classics', 'Everyday Meals', 'Everyday Snacks'];

const Nutrition = () => {
  const notify = useNotification();
  const { results, loading: searchLoading, searchFood, clearResults } = useFetchNutrition();
  const [searchQuery, setSearchQuery] = useState('');
  const [logs, setLogs] = useState([]);
  const [totals, setTotals] = useState({ calories: 0, protein: 0, fat: 0, carbs: 0 });
  const [loading, setLoading] = useState(true);
  const [mealType, setMealType] = useState('snack');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCategory, setSelectedCategory] = useState('High Protein');
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customFood, setCustomFood] = useState({
    foodName: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    servingSize: '1 serving'
  });

  const handleLogCustomFood = async (e) => {
    e.preventDefault();
    if (!customFood.foodName || !customFood.calories) {
      return notify.error('Please enter food name and calories');
    }
    try {
      const payload = {
        foodName: customFood.foodName,
        calories: Number(customFood.calories) || 0,
        protein: Number(customFood.protein) || 0,
        carbs: Number(customFood.carbs) || 0,
        fat: Number(customFood.fat) || 0,
        servingSize: customFood.servingSize || '1 serving',
        mealType,
        date: selectedDate
      };
      const res = await api.post('/nutrition/log', payload);
      notify.success(res.data.note || `Logged ${payload.foodName}`);
      fetchLogs(selectedDate);
      setShowCustomModal(false);
      setCustomFood({ foodName: '', calories: '', protein: '', carbs: '', fat: '', servingSize: '1 serving' });
    } catch (err) {
      notify.error('Failed to log custom meal');
    }
  };

  useEffect(() => {
    fetchLogs(selectedDate);
  }, [selectedDate]);

  const fetchLogs = async (date) => {
    try {
      const res = await api.get(`/nutrition/logs?date=${date}`);
      setLogs(res.data.data || []);
      setTotals(res.data.totals || { calories: 0, protein: 0, fat: 0, carbs: 0 });
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.length >= 2) {
        searchFood(searchQuery);
      } else {
        clearResults();
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleAddFood = async (food) => {
    try {
      const payload = {
        foodName: food.label || food.foodName,
        calories: food.calories || 0,
        protein: food.protein || 0,
        fat: food.fat || 0,
        carbs: food.carbs || 0,
        servingSize: '100g',
        mealType,
        date: selectedDate
      };
      const res = await api.post('/nutrition/log', payload);
      notify.success(res.data.note || `Logged ${payload.foodName}`);
      fetchLogs(selectedDate);
      setSearchQuery('');
      clearResults();
    } catch (err) {
      notify.error('Failed to log food');
    }
  };

  const handleDeleteLog = async (id) => {
    if (!window.confirm('Delete this food entry?')) return;
    try {
      await api.delete(`/nutrition/log/${id}`);
      notify.success('Entry removed');
      fetchLogs(selectedDate);
    } catch (err) {
      notify.error('Failed to delete');
    }
  };

  const handleVoiceResult = useCallback((parsed) => {
    if (parsed && parsed.food) {
      setSearchQuery(parsed.food);
      notify.info(`Voice: "${parsed.raw}" → searching "${parsed.food}"`);
    }
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-12 bg-gray-50 dark:bg-surface-950">
      <div className="container-custom">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-gray-900 dark:text-white">
              Nutrition <span className="gradient-text">Tracker</span>
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Search, log, and track your daily nutrition</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date:</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="glass-input !py-1.5 !px-3 text-sm font-medium"
            />
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left: Search + Results */}
          <div className="lg:col-span-3 space-y-6">
            {/* Search */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card-static"
            >
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-300 z-10 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search food... (e.g., chicken, rice, banana)"
                    className="glass-input w-full !pl-11"
                  />
                </div>
                <VoiceLogButton onResult={handleVoiceResult} />
              </div>

              {/* Meal Type Selector */}
              <div className="flex items-center gap-2 mt-3">
                <span className="text-xs text-gray-400 mr-1">Meal:</span>
                {['breakfast', 'lunch', 'dinner', 'snack'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setMealType(type)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all capitalize ${
                      mealType === type
                        ? 'bg-primary-100 dark:bg-primary-500/20 text-primary-700 dark:text-primary-300'
                        : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Search Results */}
            {searchLoading && (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
              </div>
            )}

            <AnimatePresence>
              {results.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-3"
                >
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Search Results ({results.length})
                  </h3>
                  {results.map((food, i) => (
                    <NutritionCard key={food.foodId || i} food={food} onAdd={handleAddFood} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {searchQuery.length >= 2 && !searchLoading && results.length === 0 && (
              <div className="glass-card text-center py-8 px-4">
                <div className="w-12 h-12 rounded-2xl bg-primary-500/10 text-primary-500 mx-auto flex items-center justify-center mb-3">
                  <HiOutlinePlus className="w-6 h-6" />
                </div>
                <h4 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                  No database match for "{searchQuery}"
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs mx-auto mb-4">
                  Can't find what you're looking for? You can easily log it as a custom homemade meal!
                </p>
                <button
                  onClick={() => {
                    setCustomFood({ ...customFood, foodName: searchQuery });
                    setShowCustomModal(true);
                  }}
                  className="btn-primary !py-2 !px-4 text-xs font-medium"
                >
                  + Create Custom Meal "{searchQuery}"
                </button>
              </div>
            )}

            {/* Popular & Common Foods Catalog when not searching */}
            {searchQuery.length < 2 && results.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card-static"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-display font-bold text-gray-900 dark:text-white">
                      Popular Foods Catalog 🍎
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      1-click instant logging for common meals & snacks
                    </p>
                  </div>
                  <button
                    onClick={() => setShowCustomModal(true)}
                    className="btn-primary !py-1.5 !px-3 text-xs inline-flex items-center gap-1.5"
                  >
                    <HiOutlinePlus className="w-3.5 h-3.5" />
                    Custom Meal
                  </button>
                </div>

                {/* Category Tabs */}
                <div className="flex flex-wrap gap-1.5 mb-4 border-b border-gray-100 dark:border-white/10 pb-3">
                  {POPULAR_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                        selectedCategory === cat
                          ? 'bg-primary-500 text-white shadow-sm shadow-primary-500/25'
                          : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Food Cards Grid */}
                <div className="grid sm:grid-cols-2 gap-3">
                  {POPULAR_FOODS.filter((f) => f.category === selectedCategory).map((food, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-white dark:bg-surface-900 border border-gray-200/80 dark:border-white/10 hover:border-primary-500/50 transition-all flex items-center justify-between gap-3"
                    >
                      <div>
                        <h4 className="text-xs font-semibold text-gray-900 dark:text-white">
                          {food.label}
                        </h4>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                          <span className="text-amber-600 dark:text-amber-400">{food.calories} kcal</span>
                          <span>•</span>
                          <span className="text-primary-600 dark:text-primary-400">{food.protein}g P</span>
                          <span>•</span>
                          <span>{food.carbs}g C</span>
                          <span>•</span>
                          <span>{food.fat}g F</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleAddFood(food)}
                        className="p-2 rounded-lg bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 hover:bg-primary-500 hover:text-white dark:hover:bg-primary-500 dark:hover:text-white transition-colors"
                        title="Quick add this food"
                      >
                        <HiOutlinePlus className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right: Today's Log */}
          <div className="lg:col-span-2 space-y-6">
            {/* Daily Totals */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card-static"
            >
              <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white mb-4">Today's Totals</h3>
              <div className="grid grid-cols-2 gap-4">
                <TotalItem label="Calories" value={totals.calories} unit="kcal" color="text-amber-500" />
                <TotalItem label="Protein" value={totals.protein} unit="g" color="text-primary-500" />
                <TotalItem label="Fat" value={totals.fat} unit="g" color="text-red-400" />
                <TotalItem label="Carbs" value={totals.carbs} unit="g" color="text-accent-500" />
              </div>
            </motion.div>

            {/* Today's Logs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
                Today's Log ({logs.length} entries)
              </h3>
              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
                </div>
              ) : logs.length > 0 ? (
                <div className="space-y-3">
                  <AnimatePresence>
                    {logs.map((log) => (
                      <NutritionCard key={log._id} food={log} onDelete={handleDeleteLog} isLogged />
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="glass-card text-center py-8">
                  <p className="text-gray-400 text-sm">No meals logged today</p>
                  <p className="text-gray-400 text-xs mt-1">Search or choose from Popular Foods to get started</p>
                </div>
              )}
            </motion.div>
          </div>
        </div>

        {/* Custom Food Modal */}
        <AnimatePresence>
          {showCustomModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card-static w-full max-w-md bg-white dark:bg-surface-900 shadow-2xl border border-gray-200 dark:border-white/10"
              >
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100 dark:border-white/10">
                  <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white">
                    Add Custom / Homemade Meal
                  </h3>
                  <button
                    onClick={() => setShowCustomModal(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleLogCustomFood} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Meal / Recipe Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customFood.foodName}
                      onChange={(e) => setCustomFood({ ...customFood, foodName: e.target.value })}
                      placeholder="e.g., Mom's Chicken Curry, Special Smoothie"
                      className="glass-input w-full"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                        Calories (kcal) *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={customFood.calories}
                        onChange={(e) => setCustomFood({ ...customFood, calories: e.target.value })}
                        placeholder="e.g., 350"
                        className="glass-input w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                        Protein (g)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={customFood.protein}
                        onChange={(e) => setCustomFood({ ...customFood, protein: e.target.value })}
                        placeholder="e.g., 25"
                        className="glass-input w-full"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                        Carbs (g)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={customFood.carbs}
                        onChange={(e) => setCustomFood({ ...customFood, carbs: e.target.value })}
                        placeholder="e.g., 40"
                        className="glass-input w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                        Fat (g)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={customFood.fat}
                        onChange={(e) => setCustomFood({ ...customFood, fat: e.target.value })}
                        placeholder="e.g., 10"
                        className="glass-input w-full"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Serving Size / Amount
                    </label>
                    <input
                      type="text"
                      value={customFood.servingSize}
                      onChange={(e) => setCustomFood({ ...customFood, servingSize: e.target.value })}
                      placeholder="e.g., 1 bowl, 1 serving, 250g"
                      className="glass-input w-full"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCustomModal(false)}
                      className="btn-secondary flex-1 py-2.5 text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-primary flex-1 py-2.5 text-sm font-medium"
                    >
                      Save & Log Food
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const TotalItem = ({ label, value, unit, color }) => (
  <div className="text-center p-3 rounded-xl bg-gray-50 dark:bg-white/5">
    <div className={`text-xl font-bold ${color}`}>{Math.round(value)}</div>
    <div className="text-xs text-gray-400 mt-0.5">{label} ({unit})</div>
  </div>
);

export default Nutrition;
