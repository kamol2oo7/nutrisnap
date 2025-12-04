import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { MacroNutrients, DailyGoal } from '../types';

interface MacroChartProps {
  current: MacroNutrients;
  goal: DailyGoal;
  isDarkMode?: boolean;
}

export const MacroChart: React.FC<MacroChartProps> = ({ current, goal, isDarkMode = false }) => {
  const remaining = Math.max(0, goal.calories - current.calories);
  
  const data = [
    { name: 'Consumed', value: current.calories },
    { name: 'Remaining', value: remaining }
  ];

  // Dark Mode: Bright Green + Dark Grey
  // Light Mode: Green + Light Grey (Previously Black + Grey)
  const COLORS = isDarkMode 
    ? ['#22c55e', '#27272a'] 
    : ['#22c55e', '#E7E5E4']; 

  return (
    <div className="relative h-full w-full flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={85}
            startAngle={90}
            endAngle={-270}
            dataKey="value"
            stroke="none"
            cornerRadius={10}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      
      {/* Center Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className={`text-4xl font-serif font-bold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>
          {Math.round((current.calories / goal.calories) * 100)}%
        </span>
        <span className={`text-xs font-bold uppercase tracking-wider mt-1 ${isDarkMode ? 'text-primary-glow' : 'text-primary'}`}>
          Completed
        </span>
      </div>
    </div>
  );
};