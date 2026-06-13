import { useState } from 'react';
import type { Industry, JobPosition } from '../types';
import {
  Brain, Cloud, Gamepad2, Users, Landmark, Palette,
  Code2, Lightbulb, Cpu, BarChart3, PencilRuler,
  MessageSquare, Camera, Workflow, Server, Monitor,
  Database, Puzzle, Brush, Wand, Layout, Smartphone,
  TrendingUp, Shield, ShieldAlert, Link, Wallet,
  Search, Sparkles,
  ShoppingBag, Megaphone, Building2, Film, GraduationCap,
  Radio, Heart, Car, Briefcase,
  ChevronRight, ArrowLeft,
  Microscope, Lock, Terminal, ShoppingCart, Truck, Store,
  Video, Target, Handshake, Smile, Clapperboard, PenTool,
  Copyright, BookOpen, Users as UsersIcon, Stethoscope, Activity,
  Map, Navigation, UserPlus, DollarSign, Scale, Building,
  Network, Container, GitFork, FileSearch, BrainCircuit,
  Award, Eye, Box, Settings2, Wand as WandIcon,
  Sun, Crosshair, Rocket, Pyramid,
} from 'lucide-react';

interface IndustryExplorerProps {
  industries: Industry[];
  positions: JobPosition[];
}

const industryIconMap: Record<string, React.ElementType> = {
  Brain, Cloud, Gamepad2, Shield, Users, ShoppingBag, Megaphone,
  Landmark, Building2, Film, GraduationCap, Radio, Heart, Car,
  Palette, Briefcase,
};

const positionIconMap: Record<string, React.ElementType> = {
  Code2, Lightbulb, Cpu, BarChart3, PencilRuler, Gamepad2,
  MessageSquare, Camera, Workflow, Server, Monitor, Database,
  Puzzle, Brush, Wand, Layout, Smartphone, TrendingUp,
  Shield, ShieldAlert, Link, Wallet, Palette,
  Search, Sparkles,
  Microscope, Lock, Terminal, ShoppingCart, Truck, Store,
  Video, Target, Handshake, Smile, Clapperboard, PenTool,
  Copyright, BookOpen, UsersIcon, Stethoscope, Activity,
  Map, Navigation, UserPlus, DollarSign, Scale, Building,
  Network, Container, GitFork, FileSearch, BrainCircuit,
  Award, Eye, Box, Settings2, WandIcon,
  Sun, Crosshair, Rocket, Pyramid, Cloud,
};

export default function IndustryExplorer({ industries, positions }: IndustryExplorerProps) {
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<JobPosition | null>(null);
  const [search, setSearch] = useState('');

  const filteredIndustries = industries.filter(i =>
    i.name.includes(search) || i.description.includes(search)
  );

  const industryPositions = selectedIndustry
    ? positions.filter(p => p.industry === selectedIndustry)
    : [];

  // 如果是查看具体岗位详情
  if (selectedPosition) {
    const Icon = positionIconMap[selectedPosition.icon] || Code2;
    return (
      <div className="max-w-2xl mx-auto animate-slide-up">
        <button
          onClick={() => setSelectedPosition(null)}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </button>

        <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Icon className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{selectedPosition.title}</h2>
              <p className="text-sm text-muted-foreground">
                {industries.find(i => i.id === selectedPosition.industry)?.name}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary" />
                岗位描述
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {selectedPosition.description}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">任职要求</h3>
              <ul className="space-y-1.5">
                {selectedPosition.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                    {req}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">成长路径</h3>
              <div className="bg-muted/50 rounded-xl p-4 text-sm text-muted-foreground">
                {selectedPosition.growth}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 查看某个行业下的岗位列表
  if (selectedIndustry) {
    const industry = industries.find(i => i.id === selectedIndustry)!;
    const IndustryIcon = industryIconMap[industry.icon] || Brain;
    return (
      <div className="max-w-3xl mx-auto animate-slide-up">
        <button
          onClick={() => setSelectedIndustry(null)}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          全部行业
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: `${industry.color}18` }}
          >
            <IndustryIcon className="w-6 h-6" style={{ color: industry.color }} />
          </div>
          <div>
            <h2 className="text-xl font-bold">{industry.name}</h2>
            <p className="text-sm text-muted-foreground">{industry.description}</p>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-semibold mb-2">相关团队</h3>
          <div className="flex flex-wrap gap-2">
            {industry.departments.map((dept, i) => (
              <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                {dept}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold mb-3">相关岗位</h3>
          {industryPositions.length > 0 ? (
            <div className="space-y-3">
              {industryPositions.map(pos => {
                const PosIcon = positionIconMap[pos.icon] || Code2;
                return (
                  <button
                    key={pos.id}
                    onClick={() => setSelectedPosition(pos)}
                    className="route-card w-full bg-white rounded-xl border border-border p-4 flex items-center gap-4 text-left hover:border-primary/30 hover:shadow-md cursor-pointer transition-all"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <PosIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm">{pos.title}</h4>
                      <p className="text-xs text-muted-foreground truncate">{pos.description}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-4">该行业暂无详细岗位信息</p>
          )}
        </div>
      </div>
    );
  }

  // 行业总览
  return (
    <div className="max-w-3xl mx-auto animate-slide-up">
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-1">行业 & 岗位探索</h2>
        <p className="text-sm text-muted-foreground">了解腾讯的业务方向，找到适合你的岗位</p>
      </div>

      {/* 搜索 */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="搜索行业方向..."
          className="w-full pl-10 pr-4 py-2.5 bg-white rounded-xl border border-border text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
        />
      </div>

      {/* 行业卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredIndustries.map(industry => {
          const Icon = industryIconMap[industry.icon] || Brain;
          return (
            <button
              key={industry.id}
              onClick={() => setSelectedIndustry(industry.id)}
              className="route-card bg-white rounded-xl border border-border p-4 flex items-start gap-4 text-left hover:border-primary/30 hover:shadow-md cursor-pointer transition-all"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${industry.color}18` }}
              >
                <Icon className="w-6 h-6" style={{ color: industry.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm mb-1">{industry.name}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                  {industry.description}
                </p>
                <div className="flex flex-wrap gap-1">
                  {industry.departments.slice(0, 3).map((d, i) => (
                    <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {d}
                    </span>
                  ))}
                  {industry.departments.length > 3 && (
                    <span className="text-[10px] text-muted-foreground">
                      +{industry.departments.length - 3}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
