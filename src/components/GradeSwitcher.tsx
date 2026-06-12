import { useState } from 'react';
import type { GradeLevel, GradeInfo } from '../types';
import { Compass, Sprout, Rocket, Target, RefreshCw } from 'lucide-react';

interface GradeSwitcherProps {
  grades: GradeInfo[];
  current: GradeLevel;
  onChange: (grade: GradeLevel) => void;
}

const iconMap: Record<string, React.ElementType> = { Compass, Sprout, Rocket, Target };

export default function GradeSwitcher({ grades, current, onChange }: GradeSwitcherProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground bg-muted/50 hover:bg-muted px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
      >
        <RefreshCw className="w-3 h-3" />
        切换年级
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-50" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 w-56 bg-white rounded-xl shadow-xl border border-border py-1 animate-slide-up">
            {grades.map(g => {
              const Icon = iconMap[g.icon] || Compass;
              const isActive = g.id === current;
              return (
                <button
                  key={g.id}
                  onClick={() => { onChange(g.id); setOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                    isActive ? 'bg-primary/5 text-primary font-medium' : 'hover:bg-muted/50'
                  }`}
                >
                  <Icon className="w-4 h-4" style={{ color: isActive ? undefined : g.color }} />
                  <div>
                    <div className="font-medium text-xs">{g.label}</div>
                    <div className="text-[10px] text-muted-foreground">{g.subtitle}</div>
                  </div>
                  {isActive && <div className="ml-auto w-2 h-2 rounded-full bg-primary" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
