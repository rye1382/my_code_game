// 用户年级类型
export type GradeLevel = 'freshman' | 'sophomore' | 'junior' | 'senior';

export interface GradeInfo {
  id: GradeLevel;
  label: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
}

// 对话消息
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  suggestions?: string[];
}

// 行业分类
export interface Industry {
  id: string;
  name: string;
  icon: string;
  description: string;
  departments: string[];
  color: string;
}

// 岗位信息
export interface JobPosition {
  id: string;
  title: string;
  industry: string;
  description: string;
  requirements: string[];
  growth: string;
  icon: string;
}

// 成长路线节点
export interface RouteNode {
  id: string;
  grade: GradeLevel;
  phase: string;
  title: string;
  description: string;
  icon: string;
  actions: string[];
}

// 校招资讯
export interface CampusNews {
  id: string;
  title: string;
  type: 'intern' | 'fulltime' | 'event' | 'course';
  date: string;
  description: string;
  tags: string[];
}
