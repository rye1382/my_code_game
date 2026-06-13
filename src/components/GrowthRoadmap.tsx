import { useState } from 'react';
import type { GradeLevel, RouteNode, Industry } from '../types';
import {
  Compass, Search, BookOpen, GitBranch, FolderGit2, MessageSquare,
  FileText, Send, Zap, Target, Scale, Rocket, CheckCircle2,
  ArrowRight, Filter, Layers,
  Brain, Cloud, Gamepad2, Shield, Users, ShoppingBag, Megaphone,
  Landmark, Building2, Film, GraduationCap, Radio, Heart, Car,
  Palette, Briefcase,
  Sigma, Network, FileSearch, BrainCircuit, Award, TrendingUp,
  GitCompare, Terminal, Container, GitFork, Puzzle, Pyramid,
  Eye, Box, Trophy, Settings2, Wand, Sun, Crosshair,
  Globe, Binary, Swords, Tool, Lock, Microscope, Sword,
  Flag, BarChart3, Figma, ClipboardList, DollarSign, Map, Code2,
  Database, Server,
} from 'lucide-react';

interface GrowthRoadmapProps {
  routes: RouteNode[];
  grade: GradeLevel;
  color: string;
  industries: Industry[];
}

const iconMap: Record<string, React.ElementType> = {
  Compass, Search, BookOpen, GitBranch, FolderGit2, MessageSquare,
  FileText, Send, Zap, Target, Scale, Rocket,
  Brain, Cloud, Gamepad2, Shield, Users, ShoppingBag, Megaphone,
  Landmark, Building2, Film, GraduationCap, Radio, Heart, Car,
  Palette, Briefcase,
  Sigma, Network, FileSearch, BrainCircuit, Award, TrendingUp,
  GitCompare, Terminal, Container, GitFork, Puzzle, Pyramid,
  Eye, Box, Trophy, Settings2, Wand, Sun, Crosshair,
  Globe, Binary, Swords, Tool, Lock, Microscope, Sword,
  Flag, BarChart3, Figma, ClipboardList, DollarSign, Map, Code2,
  Database, Server,
};

const gradeLabels: Record<GradeLevel, string> = {
  freshman: '大一',
  sophomore: '大二',
  junior: '大三',
  senior: '大四/研究生',
};

const phaseLabels = ['Phase 1', 'Phase 2', 'Phase 3'];
const phaseNames: Record<GradeLevel, Record<string, string>> = {
  freshman: { 'Phase 1': '认知启蒙', 'Phase 2': '方向探索', 'Phase 3': '基础建设' },
  sophomore: { 'Phase 1': '方向选择', 'Phase 2': '实战积累', 'Phase 3': '软技能' },
  junior: { 'Phase 1': '简历准备', 'Phase 2': '实习申请', 'Phase 3': '深度体验' },
  senior: { 'Phase 1': '秋招冲刺', 'Phase 2': 'Offer选择', 'Phase 3': '职场启航' },
};

const industryIconMap: Record<string, React.ElementType> = {
  ai: Brain, cloud: Cloud, game: Gamepad2, security: Shield,
  social: Users, ecommerce: ShoppingBag, advertising: Megaphone,
  fintech: Landmark, enterprise: Building2, media: Film,
  education: GraduationCap, iot: Radio, health: Heart,
  auto: Car, design: Palette, hr_admin: Briefcase,
};

export default function GrowthRoadmap({ routes, grade, color, industries }: GrowthRoadmapProps) {
  const [completedNodes, setCompletedNodes] = useState<Set<string>>(new Set());
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);

  // 获取有行业专属路线的行业列表
  const industryRoutes = routes.filter(r => r.industry);
  const availableIndustries = industries.filter(ind =>
    industryRoutes.some(r => r.industry === ind.id)
  );

  // 过滤路线：通用路线 + 选中行业的专属路线
  const gradeRoutes = routes.filter(r => {
    if (r.grade !== grade) return false;
    if (!r.industry) return true; // 通用路线始终显示
    if (selectedIndustry === null) return false; // 未选行业时不显示专属路线
    return r.industry === selectedIndustry;
  });

  const toggleNode = (id: string) => {
    setCompletedNodes(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const completedCount = gradeRoutes.filter(r => completedNodes.has(r.id)).length;
  const progress = gradeRoutes.length > 0 ? (completedCount / gradeRoutes.length) * 100 : 0;

  return (
    <div className="max-w-3xl mx-auto animate-slide-up">
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-1">成长路线图</h2>
        <p className="text-sm text-muted-foreground">
          {gradeLabels[grade]}专属 · 阶段性成长计划
        </p>
      </div>

      {/* 行业筛选 */}
      {availableIndustries.length > 0 && (
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">选择行业方向查看专属路线</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedIndustry(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                selectedIndustry === null
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-muted-foreground border-border hover:border-primary/30'
              }`}
            >
              <Layers className="w-3 h-3 inline mr-1" />
              通用路线
            </button>
            {availableIndustries.map(ind => {
              const Icon = industryIconMap[ind.id] || Briefcase;
              const isSelected = selectedIndustry === ind.id;
              return (
                <button
                  key={ind.id}
                  onClick={() => setSelectedIndustry(ind.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                    isSelected
                      ? 'text-white border-transparent'
                      : 'bg-white text-muted-foreground border-border hover:border-primary/30'
                  }`}
                  style={isSelected ? { backgroundColor: ind.color, borderColor: ind.color } : {}}
                >
                  <Icon className="w-3 h-3 inline mr-1" />
                  {ind.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 进度条 */}
      <div className="bg-white rounded-2xl border border-border p-5 mb-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold">总体进度</span>
          <span className="text-sm text-muted-foreground">
            {completedCount} / {gradeRoutes.length} 项完成
          </span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${progress}%`,
              background: `linear-gradient(90deg, ${color}, ${color}dd)`,
            }}
          />
        </div>
      </div>

      {/* 路线节点 */}
      <div className="space-y-6">
        {phaseLabels.map((phase) => {
          const phaseRoutes = gradeRoutes.filter(r => r.phase === phase);
          if (phaseRoutes.length === 0) return null;
          const phaseName = phaseNames[grade]?.[phase] || phase;

          return (
            <div key={phase}>
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: color }}
                >
                  {phase.replace('Phase ', '')}
                </div>
                <h3 className="font-semibold text-sm">{phaseName}</h3>
              </div>

              <div className="space-y-3">
                {phaseRoutes.map((node) => {
                  const Icon = iconMap[node.icon] || Compass;
                  const isCompleted = completedNodes.has(node.id);
                  const industryInfo = node.industry ? industries.find(i => i.id === node.industry) : null;
                  return (
                    <div
                      key={node.id}
                      className={`route-card bg-white rounded-xl border p-4 transition-all cursor-pointer ${
                        isCompleted
                          ? 'border-primary/30 bg-primary/[0.02]'
                          : 'border-border hover:border-primary/20 hover:shadow-sm'
                      }`}
                      onClick={() => toggleNode(node.id)}
                    >
                      <div className="flex items-start gap-4">
                        <button
                          className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                            isCompleted ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <div
                              className="w-5 h-5 rounded flex items-center justify-center"
                              style={{ backgroundColor: `${color}18` }}
                            >
                              <Icon className="w-3 h-3" style={{ color }} />
                            </div>
                            <h4 className={`font-semibold text-sm ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                              {node.title}
                            </h4>
                            {industryInfo && (
                              <span
                                className="text-[10px] px-1.5 py-0.5 rounded-full text-white"
                                style={{ backgroundColor: industryInfo.color }}
                              >
                                {industryInfo.name}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mb-3">
                            {node.description}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {node.actions.map((action, i) => (
                              <span
                                key={i}
                                className={`text-[10px] px-2 py-0.5 rounded-full ${
                                  isCompleted
                                    ? 'bg-primary/10 text-primary'
                                    : 'bg-muted text-muted-foreground'
                                }`}
                              >
                                {action}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 连接箭头 */}
              {phase !== 'Phase 3' && (
                <div className="flex justify-center py-2">
                  <ArrowRight className="w-5 h-5 text-muted-foreground/40" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
