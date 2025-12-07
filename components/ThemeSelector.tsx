import React from 'react';
import { Palette, Box, Gamepad2, Smile } from 'lucide-react';
import { ThemeType, ThemeConfig } from '../types';

interface ThemeSelectorProps {
  currentTheme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  themeConfig: ThemeConfig;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ currentTheme, setTheme, themeConfig }) => {
  return (
    <div className={`fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 flex gap-2 p-2 ${themeConfig.bgClass} ${themeConfig.borderClass} shadow-xl rounded-full`}>
      <ThemeButton 
        isActive={currentTheme === 'simple'} 
        onClick={() => setTheme('simple')}
        icon={<Palette size={18} />}
        label="Simple"
      />
      <ThemeButton 
        isActive={currentTheme === 'industrial'} 
        onClick={() => setTheme('industrial')}
        icon={<Box size={18} />}
        label="Indus"
      />
      <ThemeButton 
        isActive={currentTheme === 'cartoon'} 
        onClick={() => setTheme('cartoon')}
        icon={<Smile size={18} />}
        label="Toon"
      />
      <ThemeButton 
        isActive={currentTheme === 'game'} 
        onClick={() => setTheme('game')}
        icon={<Gamepad2 size={18} />}
        label="Game"
      />
    </div>
  );
};

const ThemeButton = ({ isActive, onClick, icon, label }: { isActive: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300
      ${isActive ? 'bg-black text-white scale-105' : 'hover:bg-black/10 text-current'}
    `}
  >
    {icon}
    <span className="text-xs font-bold hidden sm:inline">{label}</span>
  </button>
);

export default ThemeSelector;
