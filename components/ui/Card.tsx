import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`
        bg-white dark:bg-dark-card 
        rounded-[2rem] 
        border border-stone-100 dark:border-dark-border
        shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none
        transition-all duration-300
        ${onClick ? 'cursor-pointer hover:shadow-lg dark:hover:border-primary/50' : ''} 
        ${className}
      `}
    >
      {children}
    </div>
  );
};