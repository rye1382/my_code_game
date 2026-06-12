import { useState } from 'react';
import type { GradeLevel, RouteNode } from '../types';
import {
  Compass, Search, BookOpen, GitBranch, FolderGit2, MessageSquare,
  FileText, Send, Zap, Target, Scale, Rocket, CheckCircle2,
  ArrowRight,
} from 'lucide-react';

interface GrowthRoadmapProps {
  routes: RouteNode[];
  grade: GradeLevel;
  color: string;
}

const iconMap: Record<string, React.ElementType> = {
  Compass, Search, BookOpen, GitBranch, FolderGit2, MessageSquare,
  FileText, Send, Zap, Target, Scale, Rocket,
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

export default function GrowthRoadmap({ routes, grade, color }: GrowthRoadmapProps) {
  const [completedNodes, setCompletedNodes] = useState<Set<string>>(new Set());

  const gradeRoutes = routes.filter(r => r.grade === grade);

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
