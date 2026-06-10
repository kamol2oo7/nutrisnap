import React, { useState, useEffect, useMemo } from 'react';
import { AreaChart, Area, Tooltip, ResponsiveContainer } from 'recharts';
import { Analytics } from '@vercel/analytics/react';
import { FoodItem, DailyGoal, MacroNutrients, MealType, UserInfo, ActivityLevel, NutrientInfo } from './types';
import { MacroChart } from './components/MacroChart';
import { Card } from './components/ui/Card';
import { Button } from './components/ui/Button';
import { AddFoodModal } from './components/AddFoodModal';
import { Navbar } from './components/ui/Navbar';
import { searchNutrientsWithGemini, getDailyUsage, getCustomApiKey, setCustomApiKey } from './services/geminiService';

// Static Nutrient Data Definition
const NUTRIENT_DB: NutrientInfo[] = [
  { name: 'Vitamin A', unit: 'mcg', rdi: 900, category: 'Vitamin', description: 'Supports vision, immune system, and reproduction.', sources: ['Carrots', 'Sweet Potato', 'Spinach', 'Eggs'] },
  { name: 'Vitamin C', unit: 'mg', rdi: 90, category: 'Vitamin', description: 'Antioxidant needed for collagen and immune function.', sources: ['Oranges', 'Peppers', 'Strawberries', 'Broccoli'] },
  { name: 'Vitamin D', unit: 'mcg', rdi: 20, category: 'Vitamin', description: 'Crucial for bone health and immune system regulation.', sources: ['Fatty Fish', 'Fortified Milk', 'Sunlight', 'Mushrooms'] },
  { name: 'Vitamin E', unit: 'mg', rdi: 15, category: 'Vitamin', description: 'Antioxidant that protects cells from damage.', sources: ['Almonds', 'Sunflower Seeds', 'Avocado', 'Spinach'] },
  { name: 'Vitamin K', unit: 'mcg', rdi: 120, category: 'Vitamin', description: 'Essential for blood clotting and healthy bones.', sources: ['Kale', 'Broccoli', 'Brussels Sprouts', 'Green Beans'] },
  
  // B-Complex
  { name: 'Thiamin (B1)', unit: 'mg', rdi: 1.2, category: 'Vitamin', description: 'Helps convert food into energy and supports nerves.', sources: ['Whole Grains', 'Pork', 'Trout', 'Black Beans'] },
  { name: 'Riboflavin (B2)', unit: 'mg', rdi: 1.3, category: 'Vitamin', description: 'Important for growth, red blood cell production.', sources: ['Beef Liver', 'Milk', 'Yogurt', 'Mushrooms'] },
  { name: 'Niacin (B3)', unit: 'mg', rdi: 16, category: 'Vitamin', description: 'Supports DNA repair, metabolism, and skin health.', sources: ['Chicken Breast', 'Tuna', 'Peanuts', 'Avocado'] },
  { name: 'Pantothenic Acid (B5)', unit: 'mg', rdi: 5, category: 'Vitamin', description: 'Essential for fatty acid synthesis and energy.', sources: ['Mushrooms', 'Avocado', 'Sweet Potato', 'Chicken'] },
  { name: 'Vitamin B6', unit: 'mg', rdi: 1.3, category: 'Vitamin', description: 'Involved in brain development and metabolism.', sources: ['Chickpeas', 'Tuna', 'Salmon', 'Potatoes'] },
  { name: 'Biotin (B7)', unit: 'mcg', rdi: 30, category: 'Vitamin', description: 'Supports healthy hair, skin, and nails.', sources: ['Eggs', 'Salmon', 'Sunflower Seeds', 'Sweet Potato'] },
  { name: 'Folate (B9)', unit: 'mcg', rdi: 400, category: 'Vitamin', description: 'Crucial for cell division and DNA formation.', sources: ['Dark Leafy Greens', 'Beans', 'Peas', 'Nuts'] },
  { name: 'Vitamin B12', unit: 'mcg', rdi: 2.4, category: 'Vitamin', description: 'Keeps nerve and blood cells healthy.', sources: ['Meat', 'Fish', 'Dairy', 'Fortified Cereals'] },

  // Minerals
  { name: 'Iron', unit: 'mg', rdi: 18, category: 'Mineral', description: 'Essential for making hemoglobin to carry oxygen.', sources: ['Red Meat', 'Beans', 'Spinach', 'Quinoa'] },
  { name: 'Calcium', unit: 'mg', rdi: 1000, category: 'Mineral', description: 'Builds bones and teeth, helps muscles function.', sources: ['Dairy', 'Almonds', 'Leafy Greens', 'Tofu'] },
  { name: 'Magnesium', unit: 'mg', rdi: 400, category: 'Mineral', description: 'Supports muscle and nerve function, energy production.', sources: ['Nuts', 'Seeds', 'Whole Grains', 'Avocado'] },
  { name: 'Potassium', unit: 'mg', rdi: 3400, category: 'Mineral', description: 'Helps maintain fluid balance and nerve signals.', sources: ['Bananas', 'Potatoes', 'Spinach', 'Yogurt'] },
  { name: 'Zinc', unit: 'mg', rdi: 11, category: 'Mineral', description: 'Supports immune function and DNA synthesis.', sources: ['Oysters', 'Beef', 'Pumpkin Seeds', 'Lentils'] },
  { name: 'Selenium', unit: 'mcg', rdi: 55, category: 'Mineral', description: 'Important for reproduction, thyroid gland function.', sources: ['Brazil Nuts', 'Tuna', 'Halibut', 'Sardines'] },
  { name: 'Phosphorus', unit: 'mg', rdi: 700, category: 'Mineral', description: 'Works with calcium to build strong bones and teeth.', sources: ['Dairy', 'Meat', 'Lentils', 'Cashews'] },
  { name: 'Iodine', unit: 'mcg', rdi: 150, category: 'Mineral', description: 'Needed for production of thyroid hormones.', sources: ['Seaweed', 'Cod', 'Dairy', 'Iodized Salt'] },
  { name: 'Copper', unit: 'mcg', rdi: 900, category: 'Mineral', description: 'Helps make red blood cells and keeps nerve cells healthy.', sources: ['Dark Chocolate', 'Spirulina', 'Cashews', 'Sunflower Seeds'] },
  { name: 'Manganese', unit: 'mg', rdi: 2.3, category: 'Mineral', description: 'Involved in metabolism and antioxidant defense.', sources: ['Pineapple', 'Pecans', 'Oats', 'Brown Rice'] },
];

const App: React.FC = () => {
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('nutrisnap_theme');
    return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // App State
  // Initialize from localStorage or default to 'home'
  const [activeTab, setActiveTab] = useState<'home' | 'progress' | 'nutrients' | 'settings'>(() => {
    const saved = localStorage.getItem('nutrisnap_active_tab');
    if (saved === 'home' || saved === 'progress' || saved === 'nutrients' || saved === 'settings') {
      return saved;
    }
    return 'home';
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Nutrient Search State
  const [nutrientSearch, setNutrientSearch] = useState('');
  const [aiNutrientResults, setAiNutrientResults] = useState<NutrientInfo[] | null>(null);
  const [isAiSearching, setIsAiSearching] = useState(false);

  // Settings: API Key State
  const [customKeyInput, setCustomKeyInput] = useState('');
  const [dailyUsage, setDailyUsage] = useState(0);

  // Data State
  const [foods, setFoods] = useState<FoodItem[]>(() => {
    const saved = localStorage.getItem('nutrisnap_foods');
    return saved ? JSON.parse(saved) : [];
  });

  const [goal, setGoal] = useState<DailyGoal>(() => {
     const saved = localStorage.getItem('nutrisnap_goal');
     return saved ? JSON.parse(saved) : { calories: 2000, protein: 150, carbs: 200, fat: 70 };
  });

  const [userInfo, setUserInfo] = useState<UserInfo>(() => {
    const saved = localStorage.getItem('nutrisnap_user_info');
    return saved ? JSON.parse(saved) : {
      height: 175,
      weight: 75,
      age: 25,
      gender: 'male',
      activityLevel: ActivityLevel.MODERATE
    };
  });

  // Effects
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
        root.classList.add('dark');
        localStorage.setItem('nutrisnap_theme', 'dark');
    } else {
        root.classList.remove('dark');
        localStorage.setItem('nutrisnap_theme', 'light');
    }
  }, [isDarkMode]);

  // Persist Active Tab
  useEffect(() => {
    localStorage.setItem('nutrisnap_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('nutrisnap_foods', JSON.stringify(foods));
  }, [foods]);

  useEffect(() => {
    localStorage.setItem('nutrisnap_goal', JSON.stringify(goal));
  }, [goal]);

  useEffect(() => {
    localStorage.setItem('nutrisnap_user_info', JSON.stringify(userInfo));
  }, [userInfo]);

  // Load API settings on mount
  useEffect(() => {
    const key = getCustomApiKey();
    if (key) setCustomKeyInput(key);
    setDailyUsage(getDailyUsage());
  }, [activeTab]); // Refresh when tab changes

  // Derived Data
  const today = new Date().toISOString().split('T')[0];

  const todaysFoods = useMemo(() => 
    foods.filter(f => new Date(f.timestamp).toISOString().split('T')[0] === today)
                 .sort((a, b) => b.timestamp - a.timestamp), 
  [foods, today]);

  const totalMacros = useMemo(() => {
    return todaysFoods.reduce((acc, curr) => ({
      calories: acc.calories + curr.calories,
      protein: acc.protein + curr.protein,
      carbs: acc.carbs + curr.carbs,
      fat: acc.fat + curr.fat
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 } as MacroNutrients);
  }, [todaysFoods]);

  const handleAddFood = (item: FoodItem) => {
    setFoods(prev => [item, ...prev]);
    setActiveTab('home'); 
    setDailyUsage(getDailyUsage()); // Update usage
  };

  const handleDeleteFood = (id: string) => {
      setFoods(prev => prev.filter(f => f.id !== id));
  };

  const handleSaveApiKey = () => {
    setCustomApiKey(customKeyInput);
    alert('API Key Saved Successfully!');
  };

  const calculateBMI = () => {
    const heightInMeters = userInfo.height / 100;
    return (userInfo.weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-400' };
    if (bmi < 24.9) return { label: 'Healthy', color: 'text-green-500' };
    if (bmi < 29.9) return { label: 'Overweight', color: 'text-orange-400' };
    return { label: 'Obese', color: 'text-red-500' };
  };

  const calculateMacros = () => {
    // Mifflin-St Jeor Equation
    let bmr = 10 * userInfo.weight + 6.25 * userInfo.height - 5 * userInfo.age;
    bmr += userInfo.gender === 'male' ? 5 : -161;

    let activityMultiplier = 1.2;
    switch(userInfo.activityLevel) {
      case ActivityLevel.SEDENTARY: activityMultiplier = 1.2; break;
      case ActivityLevel.LIGHT: activityMultiplier = 1.375; break;
      case ActivityLevel.MODERATE: activityMultiplier = 1.55; break;
      case ActivityLevel.ACTIVE: activityMultiplier = 1.725; break;
    }

    const tdee = Math.round(bmr * activityMultiplier);

    // Standard Macro Split (40/30/30 roughly)
    const protein = Math.round(userInfo.weight * 2); 
    const fat = Math.round(userInfo.weight * 0.9);
    const proteinCals = protein * 4;
    const fatCals = fat * 9;
    const remainingCals = tdee - (proteinCals + fatCals);
    const carbs = Math.max(0, Math.round(remainingCals / 4));

    setGoal({
      calories: tdee,
      protein,
      carbs,
      fat
    });
  };

  const handleNutrientSearch = async () => {
      if (!nutrientSearch.trim()) {
          setAiNutrientResults(null);
          return;
      }
      setIsAiSearching(true);
      const results = await searchNutrientsWithGemini(nutrientSearch);
      setAiNutrientResults(results);
      setDailyUsage(getDailyUsage()); // Update usage
      setIsAiSearching(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
          handleNutrientSearch();
      }
  };

  // --- Views ---

  const renderHome = () => (
    <div className="space-y-8">
        {/* Dashboard Card */}
        <Card className="p-8 relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="w-full md:w-1/2">
                    <h2 className={`text-sm font-bold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-gray-400' : 'text-stone-500'}`}>Calories Consumed</h2>
                    <div className="flex items-baseline mb-8">
                        <span className={`text-6xl font-serif font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>{totalMacros.calories}</span>
                        <span className={`ml-3 font-medium ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`}>/ {goal.calories}</span>
                    </div>

                    <div className="space-y-5">
                        <MacroProgress label="Protein" current={totalMacros.protein} max={goal.protein} color="bg-primary" isDarkMode={isDarkMode} />
                        <MacroProgress label="Carbs" current={totalMacros.carbs} max={goal.carbs} color="bg-blue-400" isDarkMode={isDarkMode} />
                        <MacroProgress label="Fat" current={totalMacros.fat} max={goal.fat} color="bg-orange-400" isDarkMode={isDarkMode} />
                    </div>
                </div>
                
                <div className="w-full md:w-1/2 flex justify-center items-center">
                    <div className="w-56 h-56 relative">
                        <MacroChart current={totalMacros} goal={goal} isDarkMode={isDarkMode} />
                    </div>
                </div>
            </div>

            {/* Internal Divider & List - Only show if data exists */}
            {todaysFoods.length > 0 && (
                <>
                    <div className={`w-full h-px my-8 ${isDarkMode ? 'bg-white/10' : 'bg-stone-100'}`}></div>

                    {/* Today's Meals Section within Card */}
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className={`text-lg font-serif font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>
                                Today's Meals
                            </h3>
                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${isDarkMode ? 'bg-dark-bg text-gray-400 border border-dark-border' : 'bg-stone-50 text-stone-500'}`}>
                                {todaysFoods.length} items
                            </span>
                        </div>

                        <div className="space-y-4">
                            {todaysFoods.map(food => (
                                <FoodCard key={food.id} food={food} onDelete={handleDeleteFood} isDarkMode={isDarkMode} />
                            ))}
                        </div>
                    </div>
                </>
            )}
        </Card>
    </div>
  );

  const renderProgress = () => {
    const last7Days = Array.from({length: 7}, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return d.toISOString().split('T')[0];
    });

    const chartData = last7Days.map(date => {
        const dayCalories = foods
            .filter(f => new Date(f.timestamp).toISOString().split('T')[0] === date)
            .reduce((sum, f) => sum + f.calories, 0);
        const dayLabel = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
        return { name: dayLabel, calories: dayCalories };
    });

    const weeklyAvg = Math.round(chartData.reduce((a, b) => a + b.calories, 0) / 7);
    const totalCalories = chartData.reduce((a,b) => a + b.calories, 0);

    return (
        <div className="flex flex-col gap-4">
             {/* Top Row: Key Metrics in Bento Grid */}
             <div className="grid grid-cols-3 gap-3">
                 {/* Avg */}
                 <div className={`p-4 rounded-[1.5rem] flex flex-col items-center justify-center text-center space-y-1 transition-all hover:scale-[1.02] ${isDarkMode ? 'bg-dark-card border border-dark-border' : 'bg-white border border-stone-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)]'}`}>
                     <div className={`p-1.5 rounded-full mb-1 ${isDarkMode ? 'bg-primary/10 text-primary' : 'bg-green-50 text-green-600'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                     </div>
                     <span className={`text-[10px] font-bold uppercase tracking-wider opacity-60 ${isDarkMode ? 'text-gray-400' : 'text-stone-500'}`}>Avg Cal</span>
                     <span className={`text-lg font-serif font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>{weeklyAvg}</span>
                 </div>
                 
                 {/* Count */}
                 <div className={`p-4 rounded-[1.5rem] flex flex-col items-center justify-center text-center space-y-1 transition-all hover:scale-[1.02] ${isDarkMode ? 'bg-dark-card border border-dark-border' : 'bg-white border border-stone-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)]'}`}>
                     <div className={`p-1.5 rounded-full mb-1 ${isDarkMode ? 'bg-orange-400/10 text-orange-400' : 'bg-orange-50 text-orange-500'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                     </div>
                     <span className={`text-[10px] font-bold uppercase tracking-wider opacity-60 ${isDarkMode ? 'text-gray-400' : 'text-stone-500'}`}>Logged</span>
                     <span className={`text-lg font-serif font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>{foods.length}</span>
                 </div>

                 {/* Weight */}
                 <div className={`p-4 rounded-[1.5rem] flex flex-col items-center justify-center text-center space-y-1 transition-all hover:scale-[1.02] ${isDarkMode ? 'bg-dark-card border border-dark-border' : 'bg-white border border-stone-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)]'}`}>
                     <div className={`p-1.5 rounded-full mb-1 ${isDarkMode ? 'bg-blue-400/10 text-blue-400' : 'bg-blue-50 text-blue-500'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" /></svg>
                     </div>
                     <span className={`text-[10px] font-bold uppercase tracking-wider opacity-60 ${isDarkMode ? 'text-gray-400' : 'text-stone-500'}`}>Weight</span>
                     <div className="flex items-baseline gap-0.5">
                        <span className={`text-lg font-serif font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>{userInfo.weight}</span>
                        <span className="text-[10px] opacity-50">kg</span>
                     </div>
                 </div>
             </div>

             {/* Chart Card */}
             <Card className="w-full h-[18rem] p-0 relative overflow-hidden flex flex-col shadow-none border-0 ring-1 ring-inset ring-stone-100 dark:ring-dark-border">
                <div className="absolute top-6 left-6 z-10 pointer-events-none">
                    <h2 className={`text-xl font-serif font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>Trend</h2>
                    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full mt-1 ${isDarkMode ? 'bg-white/5 text-gray-400' : 'bg-stone-100 text-stone-500'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full bg-primary ${totalCalories > 0 ? 'animate-pulse' : ''}`}></span>
                        <span className="text-[10px] font-bold uppercase tracking-wider">Last 7 Days</span>
                    </div>
                </div>
                
                <div className="flex-1 w-full mt-4">
                    {totalCalories > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 40, right: 0, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <Tooltip 
                                    cursor={{ stroke: '#22c55e', strokeWidth: 1, strokeDasharray: '4 4' }}
                                    content={({ active, payload, label }) => {
                                        if (active && payload && payload.length) {
                                        return (
                                            <div className={`px-4 py-3 rounded-2xl shadow-xl backdrop-blur-md border ${isDarkMode ? 'bg-dark-card/90 border-dark-border text-white' : 'bg-white/90 border-stone-100 text-stone-900'}`}>
                                                <p className="text-[10px] font-bold uppercase opacity-50 mb-1">{label}</p>
                                                <p className="text-xl font-serif font-bold text-primary">{payload[0].value} <span className="text-xs">kcal</span></p>
                                            </div>
                                        );
                                        }
                                        return null;
                                    }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="calories" 
                                    stroke="#22c55e" 
                                    strokeWidth={4}
                                    fill="url(#colorCal)" 
                                    animationDuration={1500}
                                    animationEasing="ease-out"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full w-full flex flex-col items-center justify-center opacity-40">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                             </svg>
                             <p className="text-sm font-bold uppercase tracking-widest">No Data Yet</p>
                        </div>
                    )}
                </div>
             </Card>
        </div>
    );
  };

  const renderNutrients = () => {
    let displayedNutrients = aiNutrientResults || NUTRIENT_DB;

    if (!aiNutrientResults) {
        if (nutrientSearch.trim()) {
            displayedNutrients = NUTRIENT_DB.filter(n => 
                n.name.toLowerCase().includes(nutrientSearch.toLowerCase()) || 
                n.sources.some(s => s.toLowerCase().includes(nutrientSearch.toLowerCase()))
            );
        } else {
            displayedNutrients = NUTRIENT_DB;
        }
    }

    return (
        <div className="space-y-6 pb-20">
             {/* Header with Search */}
             <div className="flex flex-col gap-4">
                 <h2 className={`text-2xl font-serif font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>Nutrients & Vitamins</h2>
                 <div className="relative flex gap-2">
                    <div className="relative flex-1">
                        <input 
                            type="text" 
                            placeholder="Search 'Zinc', 'Avocado', 'Eye Health'..." 
                            value={nutrientSearch}
                            onKeyDown={handleKeyDown}
                            onChange={(e) => {
                                setNutrientSearch(e.target.value);
                                if (!e.target.value) setAiNutrientResults(null); 
                            }}
                            className={`w-full py-3 pl-12 pr-4 rounded-2xl text-sm font-medium transition-all outline-none border focus:ring-2 focus:ring-primary/50 ${
                                isDarkMode 
                                ? 'bg-dark-card border-dark-border text-white placeholder-gray-500 focus:border-primary' 
                                : 'bg-white border-stone-100 text-stone-900 placeholder-stone-400 focus:border-primary'
                            }`}
                        />
                        <svg className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    
                    <button 
                        onClick={handleNutrientSearch}
                        disabled={isAiSearching || !nutrientSearch.trim()}
                        className={`px-4 rounded-2xl flex items-center justify-center transition-all ${
                             isDarkMode 
                             ? 'bg-primary/10 text-primary hover:bg-primary/20' 
                             : 'bg-primary text-white hover:bg-primary-hover shadow-lg shadow-primary/30'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        {isAiSearching ? (
                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
                            </svg>
                        )}
                    </button>
                 </div>
                 {aiNutrientResults && (
                    <div className="flex justify-between items-center px-1">
                        <span className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-primary' : 'text-primary'}`}>AI Search Results</span>
                        <button 
                            onClick={() => { setAiNutrientResults(null); setNutrientSearch(''); }}
                            className={`text-xs hover:underline ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`}
                        >
                            Clear Results
                        </button>
                    </div>
                 )}
             </div>

             {/* Nutrient Details Grid */}
             <div className="grid grid-cols-1 gap-4">
                 {/* Results List */}
                 {!isAiSearching && displayedNutrients.map((n) => {
                     return (
                        <Card key={n.name} className="p-0 overflow-hidden group">
                            <div className="p-6">
                                {/* Header: Icon + Name (Centered Vertically) */}
                                <div className="flex items-center gap-4 mb-4">
                                    <div className={`h-10 w-10 rounded-full flex items-center justify-center font-serif font-bold text-lg flex-shrink-0 ${
                                        isDarkMode ? 'bg-white/10 text-white' : 'bg-stone-100 text-stone-900'
                                    }`}>
                                        {n.name.split(' ')[1]?.[0] || n.name[0]}
                                    </div>
                                    <div>
                                        <h4 className={`font-bold leading-none ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>{n.name}</h4>
                                        <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`}>{n.category}</p>
                                    </div>
                                </div>
                                
                                <p className={`text-sm leading-relaxed mb-4 ${isDarkMode ? 'text-gray-400' : 'text-stone-500'}`}>
                                    {n.description}
                                </p>

                                <div className="flex items-center justify-between text-xs mb-4">
                                     <span className={`font-medium ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`}>Rec. Daily Intake</span>
                                     <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>{n.rdi} {n.unit}</span>
                                </div>

                                {/* Food Sources */}
                                <div>
                                    <p className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`}>Best Sources</p>
                                    <div className="flex flex-wrap gap-2">
                                        {n.sources.map((source, idx) => (
                                            <span key={idx} className={`text-xs px-2.5 py-1 rounded-md border ${
                                                isDarkMode 
                                                ? 'border-dark-border bg-dark-bg text-gray-300' 
                                                : 'border-stone-100 bg-stone-50 text-stone-600'
                                            }`}>
                                                {source}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Card>
                     );
                 })}
             </div>
        </div>
    );
  };

  const renderSettings = () => {
    const bmi = calculateBMI();
    const bmiCategory = getBMICategory(Number(bmi));

    const inputStyle = `w-full bg-transparent border-b-2 font-medium py-2 px-1 focus:outline-none transition-colors ${isDarkMode ? 'border-dark-border text-white focus:border-primary' : 'border-stone-200 text-stone-900 focus:border-stone-800'}`;
    const labelStyle = `text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`;

    return (
        <div className="space-y-6">
             {/* Profile Section */}
             <Card className="p-8">
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <h3 className={`font-serif font-bold text-xl ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>My Profile</h3>
                        <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`}>Personalize your metrics</p>
                    </div>
                    <div className="text-right">
                         <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`}>BMI</div>
                         <div className={`text-2xl font-serif font-bold ${bmiCategory.color}`}>{bmi}</div>
                         <div className="text-[10px] opacity-70">{bmiCategory.label}</div>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    <div>
                        <label className={labelStyle}>Height (cm)</label>
                        <input type="number" value={userInfo.height} onChange={(e) => setUserInfo({...userInfo, height: Number(e.target.value)})} className={inputStyle} />
                    </div>
                    <div>
                        <label className={labelStyle}>Weight (kg)</label>
                        <input type="number" value={userInfo.weight} onChange={(e) => setUserInfo({...userInfo, weight: Number(e.target.value)})} className={inputStyle} />
                    </div>
                    <div>
                        <label className={labelStyle}>Age</label>
                        <input type="number" value={userInfo.age} onChange={(e) => setUserInfo({...userInfo, age: Number(e.target.value)})} className={inputStyle} />
                    </div>
                    <div>
                        <label className={labelStyle}>Gender</label>
                        <select value={userInfo.gender} onChange={(e) => setUserInfo({...userInfo, gender: e.target.value as 'male' | 'female'})} className={inputStyle + " appearance-none cursor-pointer"}>
                            <option value="male" className="bg-white dark:bg-stone-900">Male</option>
                            <option value="female" className="bg-white dark:bg-stone-900">Female</option>
                        </select>
                    </div>
                </div>

                <div className="mt-8">
                    <label className={labelStyle}>Activity Level</label>
                    <div className="flex gap-3 mt-3 overflow-x-auto no-scrollbar pb-2">
                        {Object.values(ActivityLevel).map((level) => (
                            <button
                                key={level}
                                onClick={() => setUserInfo({...userInfo, activityLevel: level})}
                                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                                    userInfo.activityLevel === level
                                    ? (isDarkMode ? 'bg-white text-black border-white' : 'bg-stone-900 text-white border-stone-900')
                                    : (isDarkMode ? 'border-dark-border text-gray-500 hover:text-white' : 'border-stone-200 text-stone-400 hover:text-stone-900')
                                }`}
                            >
                                {level}
                            </button>
                        ))}
                    </div>
                </div>
                
                <div className="mt-8 flex justify-end">
                    <button 
                        onClick={calculateMacros} 
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                            isDarkMode 
                            ? 'bg-primary/10 text-primary hover:bg-primary/20' 
                            : 'bg-stone-100 text-stone-900 hover:bg-stone-200'
                        }`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Auto-Calc Targets
                    </button>
                </div>
             </Card>

             {/* Targets Section */}
             <Card className="p-8">
                  <h3 className={`font-serif font-bold text-xl mb-6 ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>Daily Targets</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                      <div className="col-span-2 md:col-span-1">
                          <label className={labelStyle}>Calories</label>
                          <input type="number" value={goal.calories} onChange={e => setGoal({...goal, calories: Number(e.target.value)})} className={inputStyle} />
                      </div>
                      <div>
                          <label className={`${labelStyle} text-primary`}>Protein (g)</label>
                          <input type="number" value={goal.protein} onChange={e => setGoal({...goal, protein: Number(e.target.value)})} className={inputStyle} />
                      </div>
                      <div>
                          <label className={`${labelStyle} text-blue-400`}>Carbs (g)</label>
                          <input type="number" value={goal.carbs} onChange={e => setGoal({...goal, carbs: Number(e.target.value)})} className={inputStyle} />
                      </div>
                      <div>
                          <label className={`${labelStyle} text-orange-400`}>Fat (g)</label>
                          <input type="number" value={goal.fat} onChange={e => setGoal({...goal, fat: Number(e.target.value)})} className={inputStyle} />
                      </div>
                  </div>
              </Card>

            {/* API & Usage Section */}
            <Card className="p-8">
                <div className="mb-6">
                    <h3 className={`font-serif font-bold text-xl ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>API & Limits</h3>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`}>Manage your connection and check daily quotas.</p>
                </div>

                <div className="space-y-6">
                    {/* Usage Progress */}
                    <div>
                        <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
                             <span className={isDarkMode ? 'text-gray-400' : 'text-stone-500'}>Daily Requests (Est.)</span>
                             <span className={isDarkMode ? 'text-gray-300' : 'text-stone-600'}>{dailyUsage} / 1500</span>
                        </div>
                        <div className={`h-2 w-full rounded-full overflow-hidden ${isDarkMode ? 'bg-dark-bg' : 'bg-stone-100'}`}>
                            <div 
                                className={`h-full ${dailyUsage > 1400 ? 'bg-red-500' : 'bg-primary'} transition-all duration-500`} 
                                style={{ width: `${Math.min(100, (dailyUsage / 1500) * 100)}%` }}
                            />
                        </div>
                        <p className={`text-[10px] mt-2 ${isDarkMode ? 'text-gray-600' : 'text-stone-400'}`}>
                            Free tier limits are ~1,500 requests per day. The app uses 1 request per food scan or nutrient search.
                        </p>
                    </div>

                    {/* API Key Input */}
                    <div>
                        <label className={labelStyle}>Custom Google Gemini API Key</label>
                        <div className="flex gap-3 mt-2">
                            <input 
                                type="password" 
                                value={customKeyInput} 
                                onChange={(e) => setCustomKeyInput(e.target.value)} 
                                placeholder="Paste your AI Studio key here..."
                                className={`flex-1 bg-transparent border-b-2 font-medium py-2 px-1 focus:outline-none transition-colors ${isDarkMode ? 'border-dark-border text-white focus:border-primary placeholder-gray-700' : 'border-stone-200 text-stone-900 focus:border-stone-800 placeholder-stone-300'}`} 
                            />
                            <button 
                                onClick={handleSaveApiKey}
                                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                                    isDarkMode 
                                    ? 'bg-white text-black hover:bg-gray-200' 
                                    : 'bg-stone-900 text-white hover:bg-stone-700'
                                }`}
                            >
                                Save Key
                            </button>
                        </div>
                        <p className={`text-[10px] mt-2 ${isDarkMode ? 'text-gray-600' : 'text-stone-400'}`}>
                            Leave empty to use the default shared key. Get your own free key at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="underline hover:text-primary">aistudio.google.com</a>.
                        </p>
                    </div>
                </div>
            </Card>
        </div>
    );
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-dark-bg text-gray-100' : 'bg-[#F9F8F6] text-stone-800'} font-sans pb-32 md:pb-12`}>
      {/* Floating Top Bar */}
      <nav className={`fixed top-6 left-1/2 -translate-x-1/2 z-40 w-[90%] max-w-2xl rounded-full px-6 py-3 flex items-center justify-between border shadow-lg backdrop-blur-xl transition-all duration-300 ${
          isDarkMode 
          ? 'bg-dark-card/80 border-dark-border shadow-black/20' 
          : 'bg-white/80 border-white/50 shadow-stone-200/50'
        }`}>
          <span className={`text-xl font-serif font-bold tracking-tight ${isDarkMode ? 'text-primary-glow' : 'text-stone-900'}`}>
              NutriSnap
          </span>
          <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-full transition-colors ${isDarkMode ? 'text-white hover:bg-white/10' : 'text-stone-900 hover:bg-stone-100'}`}
              aria-label="Toggle Theme"
          >
              {isDarkMode ? (
                  // Sun Icon
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
                  </svg>
              ) : (
                  // Moon Icon
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.75 9.75 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
                  </svg>
              )}
          </button>
      </nav>

      <main className="max-w-2xl mx-auto px-6 space-y-8 pt-32" key={activeTab}>
        <div className="animate-spring-up">
            {activeTab === 'home' && renderHome()}
            {activeTab === 'progress' && renderProgress()}
            {activeTab === 'nutrients' && renderNutrients()}
            {activeTab === 'settings' && renderSettings()}
        </div>
      </main>

      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onAddClick={() => setIsModalOpen(true)}
        isDarkMode={isDarkMode}
      />

      <AddFoodModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={handleAddFood}
        isDarkMode={isDarkMode}
      />

      <Analytics />
    </div>
  );
};

// Subcomponents

const MacroProgress: React.FC<{ label: string; current: number; max: number; color: string; isDarkMode: boolean }> = ({ label, current, max, color, isDarkMode }) => {
    const percentage = Math.min(100, Math.max(0, (current / max) * 100));
    return (
        <div>
            <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
                <span className={isDarkMode ? 'text-gray-400' : 'text-stone-500'}>{label}</span>
                <span className={isDarkMode ? 'text-gray-300' : 'text-stone-600'}>{Math.round(current)} / {max}g</span>
            </div>
            <div className={`h-2.5 w-full rounded-full overflow-hidden ${isDarkMode ? 'bg-dark-bg' : 'bg-stone-100'}`}>
                <div 
                    className={`h-full ${color} transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(0,0,0,0.1)]`} 
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
};

const FoodCard: React.FC<{ food: FoodItem; onDelete: (id: string) => void; isDarkMode: boolean }> = ({ food, onDelete, isDarkMode }) => {
    
    // Determine color for health score
    const getScoreColor = (score: number) => {
        if (score >= 8) return isDarkMode ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-700';
        if (score >= 5) return isDarkMode ? 'bg-yellow-500/20 text-yellow-400' : 'bg-yellow-100 text-yellow-700';
        return isDarkMode ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-700';
    };

    return (
        <Card className="grid grid-cols-[1fr_auto] p-6 gap-6 items-stretch rounded-3xl group transition-all duration-300 hover:bg-stone-50 dark:hover:bg-white/5 animate-pop-in w-full">
             {/* Left Column: Details */}
             <div className="flex flex-col justify-between gap-3">
                 <div>
                    <h4 className={`text-lg font-bold leading-tight ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>
                        {food.name}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs opacity-70">
                        <span className={`${isDarkMode ? 'text-gray-400' : 'text-stone-500'}`}>{food.portion}</span>
                        <span className="opacity-30">•</span>
                        <span className={`uppercase font-bold tracking-wider text-[10px] ${isDarkMode ? 'text-gray-500' : 'text-stone-400'}`}>{food.mealType}</span>
                    </div>
                 </div>

                 {/* Macros Row */}
                 <div className="flex items-center gap-5 text-sm font-bold tracking-wide">
                    <div className="flex flex-col">
                        <span className={isDarkMode ? 'text-primary' : 'text-green-600'}>{food.protein}g</span>
                        <span className="text-[9px] uppercase opacity-50">Prot</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-blue-400">{food.carbs}g</span>
                        <span className="text-[9px] uppercase opacity-50">Carb</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-orange-400">{food.fat}g</span>
                        <span className="text-[9px] uppercase opacity-50">Fat</span>
                    </div>
                 </div>
             </div>

             {/* Right Column: Stats & Action */}
             <div className={`flex flex-col items-end justify-between pl-6 border-l border-dashed ${isDarkMode ? 'border-white/10' : 'border-stone-200'}`}>
                 <span className={`text-3xl font-serif font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>{food.calories}</span>
                 
                 <div className="flex flex-col items-end gap-3">
                    {food.healthScore !== undefined && (
                        <div className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide whitespace-nowrap ${getScoreColor(food.healthScore)}`}>
                            Score: {food.healthScore}
                        </div>
                     )}
                    
                    <button 
                        onClick={(e) => { e.stopPropagation(); onDelete(food.id); }}
                        className={`p-2 rounded-full transition-colors ${isDarkMode ? 'text-gray-600 hover:text-red-400 hover:bg-white/5' : 'text-stone-300 hover:text-red-500 hover:bg-stone-100'}`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                    </button>
                 </div>
             </div>
        </Card>
    );
};

export default App;
