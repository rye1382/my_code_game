import { useState } from 'react';
import type { GradeLevel, CampusNews } from '../types';
import { Calendar, ExternalLink, Clock } from 'lucide-react';

interface CampusNewsPanelProps {
  news: CampusNews[];
  grade: GradeLevel;
}

const typeConfig: Record<string, { label: string; color: string; bg: string }> = {
  intern: { label: '实习招聘', color: '#0D9488', bg: 'bg-teal-500/10 text-teal-600' },
  fulltime: { label: '校园招聘', color: '#4F46E5', bg: 'bg-indigo-500/10 text-indigo-600' },
  event: { label: '线下活动', color: '#F97316', bg: 'bg-orange-500/10 text-orange-600' },
  course: { label: '公开课', color: '#7C3AED', bg: 'bg-purple-500/10 text-purple-600' },
};

export default function CampusNewsPanel({ news }: CampusNewsPanelProps) {
  const [filter, setFilter] = useState<string>('all');

  const filtered = filter === 'all'
    ? news
    : news.filter(n => n.type === filter);

  return (
    <div className="max-w-3xl mx-auto animate-slide-up">
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-1">校招资讯</h2>
        <p className="text-sm text-muted-foreground">最新的校园招聘动态和活动信息</p>
      </div>

      {/* 筛选标签 */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
            filter === 'all'
              ? 'bg-primary text-white'
              : 'bg-muted text-muted-foreground hover:bg-muted/70'
          }`}
        >
          全部
        </button>
        {Object.entries(typeConfig).map(([key, config]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
              filter === key
                ? `${config.bg}`
                : 'bg-muted text-muted-foreground hover:bg-muted/70'
            }`}
          >
            {config.label}
          </button>
        ))}
      </div>

      {/* 资讯列表 */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const config = typeConfig[item.type];
          return (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-border p-4 hover:border-primary/20 hover:shadow-sm transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${config.bg}`}>
                      {config.label}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm mb-1.5">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                    {item.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {item.date}
                    </span>
                    {item.tags.map((tag, i) => (
                      <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Clock className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">暂无相关资讯</p>
          </div>
        )}
      </div>
    </div>
  );
}
