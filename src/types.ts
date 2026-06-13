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

// 图片附件
export interface ImageAttachment {
  id: string;
  dataUrl: string;       // base64 data URL
  fileName: string;
  fileSize: number;      // bytes
  width?: number;
  height?: number;
  source?: 'upload' | 'camera';  // 来源：上传 或 摄像头拍摄
}

// 大文件附件（PDF/Word/TXT/Markdown等）
export interface FileAttachment {
  id: string;
  fileName: string;
  fileSize: number;      // bytes
  fileType: string;      // MIME type
  textContent?: string;  // 提取的文本内容（如果是可读文件）
  dataUrl?: string;      // base64 data URL（小文件）
  pageCount?: number;    // PDF页数估算
  wordCount?: number;    // 文本字数
}

// 视频附件（摄像头录制）
export interface VideoAttachment {
  id: string;
  dataUrl: string;       // base64 data URL (video/mp4 或 video/webm)
  fileName: string;
  fileSize: number;      // bytes
  duration: number;      // 秒
  thumbnail?: string;    // 视频缩略图 base64
  width?: number;
  height?: number;
  source: 'camera';
}

// 摄像头状态
export interface CameraState {
  active: boolean;
  stream: MediaStream | null;
  mode: 'photo' | 'video';
  recording: boolean;
  recordingStartTime: number;
  error: string | null;
}

// 视频通话状态
export interface VideoCallState {
  active: boolean;
  status: 'connecting' | 'connected' | 'ended';
  localStream: MediaStream | null;
  duration: number;         // 通话时长（秒）
  transcript: VideoCallMessage[];  // 通话记录
}

// 视频通话消息
export interface VideoCallMessage {
  id: string;
  speaker: 'user' | 'ai';
  content: string;
  timestamp: number;
}

// 对话消息
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  suggestions?: string[];
  status?: 'sending' | 'sent' | 'streaming' | 'error';
  feedback?: 'like' | 'dislike' | null;
  feedbackReason?: string;
  mode?: ChatMode;
  metadata?: Record<string, unknown>;
  images?: ImageAttachment[];  // 用户上传的图片
  files?: FileAttachment[];    // 用户上传的大文件
  videos?: VideoAttachment[];  // 用户录制的视频
  callTranscript?: VideoCallMessage[];  // 视频通话记录
}

// AI 对话模式
export type ChatMode = 'normal' | 'interview' | 'resume_review' | 'daily_checkin' | 'video_call';

// AI 意图分类
export type IntentCategory =
  | 'company_intro'
  | 'job_info'
  | 'interview_prep'
  | 'resume_help'
  | 'career_plan'
  | 'internship'
  | 'skill_dev'
  | 'industry_overview'
  | 'offer_choice'
  | 'workplace_transition'
  | 'mock_interview'
  | 'resume_review'
  | 'daily_checkin'
  | 'greeting'           // 问候/打招呼
  | 'thanks'             // 感谢/道别
  | 'emotion'            // 情绪表达（开心/难过/焦虑）
  | 'small_talk'         // 闲聊/天气/日常
  | 'self_intro'         // 询问AI身份/能力
  | 'general';

// 语义层级：将意图归入高级类别，用于回复策略选择
export type SemanticLayer =
  | 'social'         // 社交互动（问候/感谢/情绪/闲聊）
  | 'identity'       // 身份认知（询问AI能力）
  | 'knowledge'      // 知识咨询（职业/行业等）
  | 'action'         // 行动请求（模拟面试/简历诊断等）
  | 'fallback';      // 兜底

export interface IntentResult {
  category: IntentCategory;
  confidence: number;
  keywords: string[];
  semanticLayer?: SemanticLayer;   // 语义层级
  sentiment?: 'positive' | 'negative' | 'neutral';  // 情感极性
  messageType?: 'greeting' | 'question' | 'statement' | 'command' | 'emotion'; // 消息类型
  needsEmpathy?: boolean;          // 是否需要共情回应
  isShortMessage?: boolean;        // 是否是短消息（<10字）
  alternativeCategories?: Array<{ category: IntentCategory; confidence: number }>; // 备选意图
}

// 模拟面试状态
export interface InterviewSession {
  active: boolean;
  role: 'technical' | 'product' | 'hr' | 'general';
  questionIndex: number;
  totalQuestions: number;
  answers: string[];
  scores: number[];
  currentQuestion: string;
}

// 简历诊断结果
export interface ResumeReviewResult {
  overallScore: number;
  sections: {
    structure: { score: number; feedback: string };
    content: { score: number; feedback: string };
    wording: { score: number; feedback: string };
    highlights: { score: number; feedback: string };
  };
  suggestions: string[];
  strengths: string[];
}

// 每日打卡
export interface DailyCheckin {
  date: string;
  grade: GradeLevel;
  completed: boolean;
  topic: string;
  reflection?: string;
}

// AI 思考过程
export interface ThinkingStep {
  id: string;
  label: string;
  detail: string;
  status: 'pending' | 'active' | 'completed';
  duration?: number; // ms
  category?: 'understand' | 'analyze' | 'reason' | 'evaluate' | 'plan' | 'output'; // 推理阶段
  confidence?: number; // 该步骤置信度 0-1
  subSteps?: string[]; // 子步骤详情
}

export interface ThinkingProcess {
  steps: ThinkingStep[];
  totalDuration: number;
  contextSummary?: string; // 上下文摘要
  intentChain?: string[]; // 推理链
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
  industry?: string;   // 关联的行业 ID（可选，用于按行业筛选成长路线）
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
