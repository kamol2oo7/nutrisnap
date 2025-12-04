import React from 'react';

interface NavbarProps {
  activeTab: 'home' | 'progress' | 'nutrients' | 'settings';
  setActiveTab: (tab: 'home' | 'progress' | 'nutrients' | 'settings') => void;
  onAddClick: () => void;
  isDarkMode: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onAddClick, isDarkMode }) => {
  return (
    /* 
      Outer div handles fixed positioning (centering).
      Inner div handles the spring-up animation.
    */
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 w-auto">
      <div className="animate-spring-up">
        <div className={`flex items-center p-2 rounded-full shadow-2xl backdrop-blur-2xl border transition-all duration-500 ${
            isDarkMode 
            ? 'bg-dark-card/90 border-dark-border shadow-black/50' 
            : 'bg-white/90 border-stone-200 shadow-stone-200/50'
          }`}>
          
          {/* Navigation Items */}
          <div className="flex items-center gap-1">
              {/* Home */}
              <NavButton 
                active={activeTab === 'home'} 
                onClick={() => setActiveTab('home')}
                isDarkMode={isDarkMode}
                icon={
                  <path 
                    d="M3 9.5L12 2.5L21 9.5V20.5A1.5 1.5 0 0 1 19.5 22H15V16H9V22H4.5A1.5 1.5 0 0 1 3 20.5V9.5Z" 
                    fill={activeTab === 'home' ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth={activeTab === 'home' ? "0" : "2"}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                }
              />
              
              {/* Progress */}
              <NavButton 
                active={activeTab === 'progress'} 
                onClick={() => setActiveTab('progress')}
                isDarkMode={isDarkMode}
                icon={
                  <g 
                    fill={activeTab === 'progress' ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth={activeTab === 'progress' ? "0" : "2"}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                     <path d="M18 20V10" strokeWidth={activeTab === 'progress' ? "0" : "2"} />
                     <path d="M12 20V4" strokeWidth={activeTab === 'progress' ? "0" : "2"} />
                     <path d="M6 20V14" strokeWidth={activeTab === 'progress' ? "0" : "2"} />
                     {activeTab === 'progress' && (
                        <>
                          <rect x="17" y="10" width="2" height="10" rx="1" />
                          <rect x="11" y="4" width="2" height="16" rx="1" />
                          <rect x="5" y="14" width="2" height="6" rx="1" />
                        </>
                     )}
                  </g>
                }
              />

              {/* Nutrients */}
              <NavButton 
                active={activeTab === 'nutrients'} 
                onClick={() => setActiveTab('nutrients')}
                isDarkMode={isDarkMode}
                icon={
                  <g>
                    <path 
                      d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.79 8.55-9.76 10H11Z"
                      fill={activeTab === 'nutrients' ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth={activeTab === 'nutrients' ? "0" : "2"}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path 
                      d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                      opacity={activeTab === 'nutrients' ? 0 : 1}
                    />
                  </g>
                }
              />

              {/* Settings */}
              <NavButton 
                active={activeTab === 'settings'} 
                onClick={() => setActiveTab('settings')}
                isDarkMode={isDarkMode}
                icon={
                   <path 
                    d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1.51 1H15a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z" 
                    fill={activeTab === 'settings' ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth={activeTab === 'settings' ? "0" : "2"}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                }
              />
          </div>

          {/* Divider */}
          <div className={`w-px h-8 mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-stone-200'}`}></div>

          {/* Add Button */}
          <button 
              onClick={onAddClick} 
              className={`group h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-90 ${
                  isDarkMode 
                  ? 'bg-primary text-black hover:bg-primary-glow' 
                  : 'bg-primary text-white hover:bg-primary-hover shadow-lg shadow-primary/30'
              }`}
              aria-label="Log Meal"
          >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 transition-transform duration-500 group-hover:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
          </button>

        </div>
      </div>
    </div>
  );
};

// Helper Component for Icon-Only Nav Items
const NavButton = ({ active, onClick, icon, isDarkMode }: any) => (
  <button 
    onClick={onClick}
    className={`relative flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
      active 
        ? (isDarkMode ? 'bg-white/10 text-white shadow-inner' : 'bg-primary/10 text-primary-hover shadow-none') 
        : (isDarkMode ? 'text-gray-500 hover:text-white hover:bg-white/5' : 'text-stone-400 hover:text-stone-600 hover:bg-stone-50')
    }`}
  >
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className={`w-6 h-6 transition-transform duration-300 ${active ? 'scale-105' : 'scale-100'}`}>
      {icon}
    </svg>
    {active && (
        <span className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${isDarkMode ? 'bg-primary' : 'bg-primary'}`} />
    )}
  </button>
);