import { useState } from 'react';
import type { GradeInfo, GradeLevel } from '../types';
import { Compass, Sprout, Rocket, Target } from 'lucide-react';

interface GradeSelectorProps {
  grades: GradeInfo[];
  onSelect: (grade: GradeLevel) => void;
}

const iconMap: Record<string, React.ElementType> = {
  Compass, Sprout, Rocket, Target,
};

export default function GradeSelector({ grades, onSelect }: GradeSelectorProps) {
  const [selected, setSelected] = useState<GradeLevel | null>(null);

  const handleClick = (grade: GradeLevel) => {
    setSelected(grade);
    setTimeout(() => onSelect(grade), 400);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-6">
        选择你的年级，开启专属成长陪伴
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {grades.map((g, idx) => {
          const Icon = iconMap[g.icon] || Compass;
          const isSelected = selected === g.id;
          return (
            <button
              key={g.id}
              onClick={() => handleClick(g.id)}
              className={`grade-card cursor-pointer text-left p-5 rounded-2xl border-2 transition-all duration-300 animate-slide-up ${
                isSelected
                  ? 'border-primary shadow-lg scale-[0.97] bg-primary/5'
                  : 'border-border bg-white/70 hover:border-primary/40'
              }`}
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${g.color}15` }}
                >
                  <Icon className="w-6 h-6" style={{ color: g.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-foreground mb-1">{g.label}</h3>
                  <p className="text-xs text-muted-foreground mb-1">{g.subtitle}</p>
                  <p className="text-sm text-muted-foreground/80">{g.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
