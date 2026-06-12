import { useState } from 'react';
import { gradeData, industries, jobPositions, growthRoutes, campusNewsList } from './data/mockData';
import type { GradeLevel } from './types';
import GradeSelector from './components/GradeSelector';
import Dashboard from './components/Dashboard';
import { Compass } from 'lucide-react';

type Page = 'home' | 'dashboard';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [grade, setGrade] = useState<GradeLevel | null>(null);

  const handleGradeSelect = (g: GradeLevel) => {
    setGrade(g);
    setCurrentPage('dashboard');
  };

  const handleBack = () => {
    setCurrentPage('home');
    setGrade(null);
  };

  return (
    <div className="min-h-screen gradient-bg">
      {currentPage === 'home' && (
        <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
          {/* Logo & Branding */}
          <div className="text-center mb-12 animate-slide-up">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 mb-6 animate-float">
              <Compass className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                鹅厂成长伙伴
              </span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg mx-auto">
              AI驱动的求职成长陪伴平台 — 从大一到大四，陪你走好每一步
            </p>
          </div>

          {/* Grade Selector */}
          <GradeSelector
            grades={gradeData}
            onSelect={handleGradeSelect}
          />

          {/* Footer */}
          <p className="mt-16 text-sm text-muted-foreground text-center">
            你的AI成长伙伴 · 腾讯雇主品牌 × 校园招聘
          </p>
        </div>
      )}

      {currentPage === 'dashboard' && grade && (
        <Dashboard
          grade={grade}
          grades={gradeData}
          industries={industries}
          positions={jobPositions}
          routes={growthRoutes}
          news={campusNewsList}
          onBack={handleBack}
          onChangeGrade={(g) => setGrade(g)}
        />
      )}
    </div>
  );
}

export default App;
