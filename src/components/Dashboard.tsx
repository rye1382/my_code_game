import { useState } from 'react';
import type { GradeLevel, GradeInfo, Industry, JobPosition, RouteNode, CampusNews } from '../types';
import { Compass, Sprout, Rocket, Target, ArrowLeft, MessageCircle, Briefcase, Map, Newspaper } from 'lucide-react';
import AIChatPanel from './AIChatPanel';
import IndustryExplorer from './IndustryExplorer';
import GrowthRoadmap from './GrowthRoadmap';
import CampusNewsPanel from './CampusNewsPanel';
import GradeSwitcher from './GradeSwitcher';

const iconMap: Record<string, React.ElementType> = { Compass, Sprout, Rocket, Target };
const gradeColors: Record<GradeLevel, string> = {
  freshman: '#0D9488',
  sophomore: '#4F46E5',
  junior: '#F97316',
  senior: '#DC2626',
};

type Tab = 'chat' | 'industry' | 'roadmap' | 'news';

interface DashboardProps {
  grade: GradeLevel;
  grades: GradeInfo[];
  industries: Industry[];
  positions: JobPosition[];
  routes: RouteNode[];
  news: CampusNews[];
  onBack: () => void;
  onChangeGrade: (grade: GradeLevel) => void;
}

const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'chat', label: 'AI 对话', icon: MessageCircle },
  { id: 'industry', label: '岗位探索', icon: Briefcase },
  { id: 'roadmap', label: '成长路线', icon: Map },
  { id: 'news', label: '校招资讯', icon: Newspaper },
];

export default function Dashboard({
  grade, grades, industries, positions, routes, news, onBack, onChangeGrade,
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const currentGrade = grades.find(g => g.id === grade)!;
  const GradeIcon = iconMap[currentGrade.icon] || Compass;
  const color = gradeColors[grade];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">首页</span>
          </button>
          <div className="flex items-center gap-2 flex-1">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${color}18` }}
            >
              <GradeIcon className="w-4 h-4" style={{ color }} />
            </div>
            <span className="font-semibold text-sm">{currentGrade.label}</span>
          </div>
          <GradeSwitcher grades={grades} current={grade} onChange={onChangeGrade} />
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="sticky top-14 z-40 bg-white/60 backdrop-blur-xl border-b border-border">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-0 overflow-x-auto">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Content Area */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        {activeTab === 'chat' && <AIChatPanel grade={grade} />}
        {activeTab === 'industry' && <IndustryExplorer industries={industries} positions={positions} />}
        {activeTab === 'roadmap' && <GrowthRoadmap routes={routes} grade={grade} color={color} industries={industries} />}
        {activeTab === 'news' && <CampusNewsPanel news={news} grade={grade} />}
      </main>
    </div>
  );
}
