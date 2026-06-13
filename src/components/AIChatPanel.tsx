import { useState, useRef, useEffect, useCallback } from 'react';
import type { GradeLevel, ChatMessage, InterviewSession, ChatMode, ThinkingProcess, ThinkingStep, ImageAttachment, FileAttachment, VideoAttachment, VideoCallMessage } from '../types';
import { aiGreetings, quickQuestions } from '../data/mockData';
import {
  detectIntent, generateResponse, streamResponse, getSmartSuggestions,
  startInterview, processInterviewAnswer, analyzeResume,
  getEncouragement, generateThinkingProcess, streamThinkingProcess,
  generateImageThinkingProcess, generateImageResponse,
  generateFileThinkingProcess, generateFileResponse,
  generateCameraPhotoThinkingProcess, generateCameraPhotoResponse,
  generateVideoThinkingProcess, generateVideoResponse,
} from '../lib/aiEngine';
import {
  Send, Sparkles, User, Bot, ThumbsUp, ThumbsDown,
  Copy, Trash2, Download,
  Target, FileSearch, CalendarCheck, X,
  Brain, ChevronDown, CheckCircle2, Loader2, Circle,
  ImagePlus, Paperclip, FileText, File,
  Camera, Video, Volume2,
} from 'lucide-react';
import CameraCapture from './CameraCapture';
import VideoCallPanel from './VideoCallPanel';

interface AIChatPanelProps {
  grade: GradeLevel;
}

const STORAGE_KEY = 'goose_chat_history_v2';

// Markdown 简易渲染
function renderMarkdown(text: string): string {
  let html = text
    .replace(/\|(.+)\|\n\|[-| :]+\|\n((?:\|.+\|\n?)*)/g,
      (_match, header, rows) => {
        const headers = header.split('|').map((h: string) => h.trim()).filter(Boolean);
        const rowLines = (rows as string).trim().split('\n').map((r: string) =>
          r.split('|').map((c: string) => c.trim()).filter(Boolean)
        ) as string[][];
        let t = '<table class="ai-table"><thead><tr>';
        headers.forEach((h: string) => { t += `<th>${h}</th>`; });
        t += '</tr></thead><tbody>';
        rowLines.forEach((row: string[]) => {
          t += '<tr>';
          row.forEach((cell: string) => { t += `<td>${cell}</td>`; });
          t += '</tr>';
        });
        t += '</tbody></table>';
        return t;
      })
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre class="ai-code"><code>$2</code></pre>')
    .replace(/`([^`]+)`/g, '<code class="ai-inline-code">$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/- \[ \] (.+)/g, '<div class="ai-checkbox"><span class="ai-checkbox-box"></span><span>$1</span></div>')
    .replace(/- \[x\] (.+)/gi, '<div class="ai-checkbox checked"><span class="ai-checkbox-box">✓</span><span>$1</span></div>')
    .replace(/^&gt; (.+)$/gm, '<blockquote class="ai-quote">$1</blockquote>')
    .replace(/^---$/gm, '<hr class="ai-hr" />')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br/>');
  return `<p>${html}</p>`;
}

// 快捷操作按钮
interface QuickAction {
  id: string;
  label: string;
  icon: React.ElementType;
  description: string;
  trigger: string;
  color: string;
}

const quickActions: QuickAction[] = [
  { id: 'interview', label: '模拟面试', icon: Target, description: '模拟真实面试场景', trigger: '我要模拟面试', color: '#F97316' },
  { id: 'resume', label: '简历诊断', icon: FileSearch, description: 'AI分析简历质量', trigger: '帮我诊断简历', color: '#4F46E5' },
  { id: 'checkin', label: '每日打卡', icon: CalendarCheck, description: '坚持每日成长反思', trigger: '每日打卡', color: '#0D9488' },
];

// ============================================================
// 思考过程展示组件
// ============================================================
// 推理阶段配置
const REASONING_CATEGORIES: Record<string, { label: string; color: string; icon: string }> = {
  understand: { label: '理解', color: '#6366F1', icon: '🔍' },
  analyze: { label: '分析', color: '#0EA5E9', icon: '📊' },
  reason: { label: '推理', color: '#F59E0B', icon: '🧠' },
  evaluate: { label: '评估', color: '#10B981', icon: '✅' },
  plan: { label: '规划', color: '#EC4899', icon: '📋' },
  output: { label: '输出', color: '#8B5CF6', icon: '✨' },
};

function ThinkingProcessDisplay({ thinking, collapsed, onToggle }: {
  thinking: ThinkingProcess;
  collapsed: boolean;
  onToggle: () => void;
}) {
  const completedCount = thinking.steps.filter(s => s.status === 'completed').length;
  const totalCount = thinking.steps.length;
  const allDone = completedCount === totalCount;
  const hasActive = thinking.steps.some(s => s.status === 'active');

  // 统计各阶段完成情况
  const categoryStats = thinking.steps.reduce((acc, s) => {
    if (s.category) {
      if (!acc[s.category]) acc[s.category] = { total: 0, completed: 0 };
      acc[s.category].total++;
      if (s.status === 'completed') acc[s.category].completed++;
    }
    return acc;
  }, {} as Record<string, { total: number; completed: number }>);

  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="thinking-process-container">
      <button
        onClick={onToggle}
        className="thinking-header"
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Brain className="w-3.5 h-3.5 flex-shrink-0" />
          {allDone ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
              <span className="text-xs font-medium">深度思考完成</span>
              <span className="text-[10px] text-muted-foreground">
                ({completedCount}/{totalCount} 步 · {thinking.totalDuration > 1000
                  ? `${(thinking.totalDuration / 1000).toFixed(1)}s`
                  : `${Math.round(thinking.totalDuration)}ms`})
              </span>
            </>
          ) : hasActive ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
              <span className="text-xs font-medium">深度推理中...</span>
              <span className="text-[10px] text-muted-foreground">
                ({completedCount}/{totalCount} 步)
              </span>
              {/* 进度条 */}
              <div className="flex-1 max-w-[60px] h-1 bg-muted rounded-full overflow-hidden ml-1">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <span className="text-xs font-medium">深度推理</span>
              <span className="text-[10px] text-muted-foreground">
                ({totalCount} 步 · 6个推理阶段)
              </span>
            </>
          )}
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-300 flex-shrink-0 ${collapsed ? '' : 'rotate-180'}`}
        />
      </button>

      <div className={`thinking-steps ${collapsed ? 'collapsed' : ''}`}>
        {/* 上下文摘要 */}
        {thinking.contextSummary && (
          <div className="thinking-context-summary">
            <span className="text-[10px] text-muted-foreground/70">{thinking.contextSummary}</span>
          </div>
        )}
        {thinking.steps.map((step, idx) => (
          <ThinkingStepRow key={step.id} step={step} isLast={idx === thinking.steps.length - 1} index={idx} />
        ))}
        {/* 阶段统计条 */}
        {!collapsed && allDone && Object.keys(categoryStats).length > 0 && (
          <div className="thinking-category-bar">
            {Object.entries(categoryStats).map(([cat, stats]) => {
              const cfg = REASONING_CATEGORIES[cat] || { label: cat, color: '#94A3B8', icon: '•' };
              return (
                <div key={cat} className="thinking-category-item" title={`${cfg.label}: ${stats.completed}/${stats.total}`}>
                  <span className="text-[10px]">{cfg.icon}</span>
                  <span className="text-[9px] text-muted-foreground">{cfg.label}</span>
                  <div className="thinking-category-dot" style={{ background: cfg.color }} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function ThinkingStepRow({ step, isLast, index }: { step: ThinkingStep; isLast: boolean; index: number }) {
  const isActive = step.status === 'active';
  const isCompleted = step.status === 'completed';
  const cfg = step.category ? REASONING_CATEGORIES[step.category] : null;

  return (
    <div className="thinking-step-row">
      {/* Timeline dot + line */}
      <div className="thinking-step-indicator">
        <div
          className={`thinking-dot ${isActive ? 'active' : isCompleted ? 'completed' : 'pending'}`}
          style={cfg && isActive ? { boxShadow: `0 0 8px ${cfg.color}80` } : undefined}
        >
          {isCompleted ? (
            <CheckCircle2 className="w-3 h-3" />
          ) : isActive ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Circle className="w-3 h-3" />
          )}
        </div>
        {!isLast && (
          <div className={`thinking-line ${isCompleted ? 'completed' : ''}`} />
        )}
      </div>

      {/* Step content */}
      <div className={`thinking-step-content ${isActive ? 'active' : ''}`}>
        <div className="flex items-center gap-2 flex-wrap">
          {/* 推理阶段标签 */}
          {cfg && (
            <span
              className="thinking-category-tag"
              style={{
                background: `${cfg.color}15`,
                color: cfg.color,
                borderColor: `${cfg.color}30`,
              }}
            >
              {cfg.icon} {cfg.label}
            </span>
          )}
          <span className={`text-xs font-medium ${isActive ? 'text-foreground' : isCompleted ? 'text-foreground/80' : 'text-muted-foreground'}`}>
            {step.label}
          </span>
          {step.confidence && isCompleted && (
            <span className="text-[10px] text-green-600/70">
              置信度 {Math.round(step.confidence * 100)}%
            </span>
          )}
          {step.duration && isCompleted && (
            <span className="text-[10px] text-muted-foreground/60">
              {step.duration > 1000 ? `${(step.duration / 1000).toFixed(1)}s` : `${Math.round(step.duration)}ms`}
            </span>
          )}
        </div>
        <p className={`text-[11px] mt-0.5 ${isActive ? 'text-muted-foreground' : 'text-muted-foreground/50'}`}>
          {step.detail}
        </p>
        {/* 子步骤展示 */}
        {step.subSteps && step.subSteps.length > 0 && isActive && (
          <div className="thinking-substeps">
            {step.subSteps.map((sub, si) => (
              <span key={si} className="thinking-substep">
                <span className="thinking-substep-dot" />
                {sub}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// 图片 & 文件处理工具
// ============================================================

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_IMAGE_COUNT = 4;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_FILE_COUNT = 3;
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
  'text/html',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];

// 文件扩展名到MIME类型的映射（用于识别无标准MIME的文件）
const EXT_MIME_MAP: Record<string, string> = {
  'pdf': 'application/pdf',
  'doc': 'application/msword',
  'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'txt': 'text/plain',
  'md': 'text/markdown',
  'markdown': 'text/markdown',
  'csv': 'text/csv',
  'json': 'application/json',
  'html': 'text/html',
  'htm': 'text/html',
  'xls': 'application/vnd.ms-excel',
  'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'ppt': 'application/vnd.ms-powerpoint',
  'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'log': 'text/plain',
  'xml': 'text/xml',
  'yaml': 'text/plain',
  'yml': 'text/plain',
  'ini': 'text/plain',
  'cfg': 'text/plain',
  'conf': 'text/plain',
  'sh': 'text/plain',
  'bash': 'text/plain',
  'py': 'text/plain',
  'js': 'text/plain',
  'ts': 'text/plain',
  'java': 'text/plain',
  'cpp': 'text/plain',
  'c': 'text/plain',
  'h': 'text/plain',
  'go': 'text/plain',
  'rs': 'text/plain',
  'sql': 'text/plain',
};

/** 根据文件名推断MIME类型 */
function getMimeType(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  return EXT_MIME_MAP[ext] || 'application/octet-stream';
}

/** 判断文件是否为大文件（非图片） */
function isDocumentFile(mimeType: string, fileName: string): boolean {
  if (mimeType.startsWith('image/')) return false;
  const resolvedType = mimeType || getMimeType(fileName);
  return !resolvedType.startsWith('image/') && !resolvedType.startsWith('video/') && !resolvedType.startsWith('audio/');
}

/** 判断是否为可读文本类型 */
function isReadableTextType(mimeType: string, fileName: string): boolean {
  const readableTypes = [
    'text/plain', 'text/markdown', 'text/csv', 'text/html', 'text/xml',
    'application/json', 'application/xml',
  ];
  if (readableTypes.includes(mimeType)) return true;
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  return ['txt', 'md', 'markdown', 'csv', 'json', 'html', 'htm', 'xml', 'log', 'yaml', 'yml', 'ini', 'cfg', 'conf', 'sh', 'bash', 'py', 'js', 'ts', 'java', 'cpp', 'c', 'h', 'go', 'rs', 'sql'].includes(ext);
}

/** 估算文本字数 */
function estimateWordCount(text: string): number {
  // 中文字数 + 英文单词数
  const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const englishWords = (text.match(/[a-zA-Z]+/g) || []).length;
  return chineseChars + englishWords;
}

/** 估算PDF页数（基于字符数粗略估算） */
function estimatePageCount(text: string): number {
  return Math.max(1, Math.ceil(text.length / 3000));
}

function readFileAsDataUrl(file: File): Promise<ImageAttachment> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      reject(new Error(`不支持的图片格式：${file.type}。支持 JPG、PNG、GIF、WebP、BMP`));
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      reject(new Error(`图片过大（${(file.size / 1024 / 1024).toFixed(1)}MB），请选择小于 10MB 的图片`));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        resolve({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          dataUrl,
          fileName: file.name,
          fileSize: file.size,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      };
      img.onerror = () => reject(new Error('图片加载失败'));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

/** 读取文件为文本内容（用于可读文本格式） */
function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file);
  });
}

/** 读取文件为 data URL（用于非文本文件的小文件预览） */
function readFileAsDataUrlGeneric(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

// ============================================================
// 主组件
// ============================================================
export default function AIChatPanel({ grade }: AIChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [thinkingProcess, setThinkingProcess] = useState<ThinkingProcess | null>(null);
  const [thinkingCollapsed, setThinkingCollapsed] = useState(false);
  const [showFeedback, setShowFeedback] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [chatMode, setChatMode] = useState<ChatMode>('normal');
  const [interviewSession, setInterviewSession] = useState<InterviewSession | null>(null);
  const [showQuickActions, setShowQuickActions] = useState(true);
  // 图片上传
  const [pendingImages, setPendingImages] = useState<ImageAttachment[]>([]);
  const [pendingFiles, setPendingFiles] = useState<FileAttachment[]>([]);
  const [pendingVideos, setPendingVideos] = useState<VideoAttachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  // 摄像头
  const [showCamera, setShowCamera] = useState(false);
  // 视频通话
  const [showVideoCall, setShowVideoCall] = useState(false);
  // 语音朗读
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasInitialized = useRef(false);
  const streamAbortRef = useRef<AbortController | null>(null);
  const thinkingAbortRef = useRef<AbortController | null>(null);

  // ==================== 持久化 ====================
  const saveToStorage = useCallback((msgs: ChatMessage[]) => {
    try {
      const toSave = msgs.slice(-50);
      localStorage.setItem(`${STORAGE_KEY}_${grade}`, JSON.stringify(toSave));
    } catch { /* ignore */ }
  }, [grade]);

  const loadFromStorage = useCallback((): ChatMessage[] | null => {
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY}_${grade}`);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { /* ignore */ }
    return null;
  }, [grade]);

  // ==================== 初始化 ====================
  useEffect(() => {
    if (!hasInitialized.current) {
      const saved = loadFromStorage();
      if (saved) {
        setMessages(saved);
        setShowQuickActions(false);
      } else {
        const greeting = aiGreetings[grade] || aiGreetings.freshman;
        const initialMsg: ChatMessage = {
          id: 'greeting', role: 'assistant', content: greeting,
          timestamp: Date.now(), suggestions: quickQuestions[grade] || [],
          feedback: null, mode: 'normal',
        };
        setMessages([initialMsg]);
      }
      hasInitialized.current = true;
    }
  }, [grade, loadFromStorage]);

  useEffect(() => {
    hasInitialized.current = false;
    setMessages([]); setInput(''); setShowClearConfirm(false);
    setStreamingContent(''); setChatMode('normal');
    setInterviewSession(null); setShowQuickActions(true);
    setThinkingProcess(null);
  }, [grade]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent, thinkingProcess]);

  useEffect(() => {
    if (messages.length > 0 && hasInitialized.current) saveToStorage(messages);
  }, [messages, saveToStorage]);

  // ==================== 思考过程 + 回复流式 ====================
  const runThinkingThenStream = useCallback(async (
    fullResponse: string,
    _intentCategory: string,
    userMessage: string,
    onComplete: (controller: AbortController) => void
  ) => {
    const intent = detectIntent(userMessage, messages, grade);
    const thinking = generateThinkingProcess(intent, userMessage, grade, messages);

    // 展开思考面板
    setThinkingProcess(thinking);
    setThinkingCollapsed(false);

    const tController = new AbortController();
    thinkingAbortRef.current = tController;

    try {
      for await (const updatedThinking of streamThinkingProcess(thinking, () => {})) {
        if (tController.signal.aborted) break;
        setThinkingProcess(updatedThinking);
      }
    } catch { /* ignore */ }

    // 短暂停顿让用户看到完成状态
    if (!tController.signal.aborted) {
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    // 自动折叠思考面板
    if (!tController.signal.aborted) {
      setThinkingCollapsed(true);
    }

    // 开始流式回复
    const sController = new AbortController();
    streamAbortRef.current = sController;

    try {
      for await (const partial of streamResponse(fullResponse, 5, 22)) {
        if (sController.signal.aborted) break;
        setStreamingContent(partial);
      }
    } catch { /* ignore */ }

    if (!sController.signal.aborted) {
      onComplete(sController);
    }

    setStreamingContent('');
    setIsTyping(false);
    streamAbortRef.current = null;
    thinkingAbortRef.current = null;

    // 保持思考过程显示但已折叠
    if (!tController.signal.aborted) {
      setTimeout(() => setThinkingProcess(null), 500);
    }
  }, [messages, grade]);

  // ==================== 发送消息 ====================
  const sendMessage = useCallback(async (text: string) => {
    const hasImages = pendingImages.length > 0;
    const hasFiles = pendingFiles.length > 0;
    const hasVideos = pendingVideos.length > 0;
    if ((!text.trim() && !hasImages && !hasFiles && !hasVideos) || isTyping) return;
    streamAbortRef.current?.abort();
    thinkingAbortRef.current?.abort();

    const imagesToSend = [...pendingImages];
    const filesToSend = [...pendingFiles];
    const videosToSend = [...pendingVideos];
    setPendingImages([]);
    setPendingFiles([]);
    setPendingVideos([]);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`, role: 'user', content: text.trim(),
      timestamp: Date.now(), feedback: null, mode: chatMode,
      images: imagesToSend.length > 0 ? imagesToSend : undefined,
      files: filesToSend.length > 0 ? filesToSend : undefined,
      videos: videosToSend.length > 0 ? videosToSend : undefined,
    };

    setMessages(prev => [...prev, userMsg]);
    setInput(''); setIsTyping(true); setStreamingContent('');
    setShowQuickActions(false);

    // 简短延迟模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 400 + Math.random() * 300));

    // ---- 模拟面试模式 ----
    if (chatMode === 'interview' && interviewSession?.active) {
      const { session, response, isComplete } = processInterviewAnswer(interviewSession, text.trim());
      setInterviewSession(session);

      await runThinkingThenStream(response, 'mock_interview', text.trim(), (controller) => {
        if (!controller.signal.aborted) {
          const aiMsg: ChatMessage = {
            id: `ai-${Date.now()}`, role: 'assistant', content: response,
            timestamp: Date.now(),
            suggestions: isComplete ? getSmartSuggestions('mock_interview', grade) : undefined,
            feedback: null, mode: 'interview',
            metadata: isComplete ? { interviewComplete: true } : undefined,
          };
          setMessages(prev => [...prev, aiMsg]);
          if (isComplete) {
            setChatMode('normal');
            setInterviewSession(null);
          }
        }
      });
      return;
    }

    // ---- 简历诊断模式 ----
    if (chatMode === 'resume_review') {
      const result = analyzeResume(text.trim());
      const starCount = Math.round(result.overallScore / 20);
      const starStr = '⭐'.repeat(starCount) + '☆'.repeat(5 - starCount);

      const response = `📋 **简历诊断报告**

---

**📊 综合评分：${result.overallScore}/100  ${starStr}**

---

**📐 结构完整性** (${result.sections.structure.score}/4)
${result.sections.structure.feedback}

**📝 内容丰富度** (${result.sections.content.score}/4)
${result.sections.content.feedback}

**✍️ 用词专业度** (${result.sections.wording.score}/5)
${result.sections.wording.feedback}

**⭐ 亮点突出度** (${result.sections.highlights.score}/5)
${result.sections.highlights.feedback}

---

**✅ 做得好的地方：**
${result.strengths.map(s => `- ${s}`).join('\n')}

**💡 改进建议：**
${result.suggestions.map(s => `- ${s}`).join('\n')}

---

需要我帮你进一步优化某个部分吗？或者你想切换到其他话题？`;

      await runThinkingThenStream(response, 'resume_review', text.trim(), (controller) => {
        if (!controller.signal.aborted) {
          const aiMsg: ChatMessage = {
            id: `ai-${Date.now()}`, role: 'assistant', content: response,
            timestamp: Date.now(), suggestions: getSmartSuggestions('resume_review', grade),
            feedback: null, mode: 'resume_review',
          };
          setMessages(prev => [...prev, aiMsg]);
        }
      });
      setChatMode('normal');
      return;
    }

    // ---- 每日打卡模式 ----
    if (chatMode === 'daily_checkin') {
      const encouragement = getEncouragement(grade);
      const reflection = text.trim();

      const response = reflection.length > 30
        ? `🌟 **打卡完成！你的思考：**

> ${reflection.length > 200 ? reflection.slice(0, 200) + '...' : reflection}

---

**💬 我的反馈：**

感谢你的认真分享！每天花一点时间思考和总结，长期积累下来会有巨大的收获。

${encouragement}

---

明天继续来打卡哦！也可以问我任何其他问题~`
        : `🤔 看起来你的回答比较简短呢~ 没关系！

不过为了更好的成长效果，建议稍微详细一点描述你的想法和感受。哪怕只是多写几句话，也能帮你更清晰地梳理思路。

要重新打卡，还是换个话题聊聊？`;

      await runThinkingThenStream(response, 'daily_checkin', text.trim(), (controller) => {
        if (!controller.signal.aborted) {
          const aiMsg: ChatMessage = {
            id: `ai-${Date.now()}`, role: 'assistant', content: response,
            timestamp: Date.now(), suggestions: getSmartSuggestions('daily_checkin', grade),
            feedback: null, mode: 'daily_checkin',
          };
          setMessages(prev => [...prev, aiMsg]);
        }
      });
      setChatMode('normal');
      return;
    }

    // ---- 图片模式（用户上传了图片）----
    if (imagesToSend.length > 0) {
      const response = generateImageResponse(imagesToSend, text.trim(), grade, messages);

      // 使用图片专用思考过程
      const imgThinking = generateImageThinkingProcess();
      setThinkingProcess(imgThinking);
      setThinkingCollapsed(false);

      const tController = new AbortController();
      thinkingAbortRef.current = tController;

      try {
        for await (const updated of streamThinkingProcess(imgThinking, () => {})) {
          if (tController.signal.aborted) break;
          setThinkingProcess(updated);
        }
      } catch { /* ignore */ }

      if (!tController.signal.aborted) {
        await new Promise(resolve => setTimeout(resolve, 300));
      }
      if (!tController.signal.aborted) {
        setThinkingCollapsed(true);
      }

      // 流式回复
      const sController = new AbortController();
      streamAbortRef.current = sController;

      try {
        for await (const partial of streamResponse(response, 5, 22)) {
          if (sController.signal.aborted) break;
          setStreamingContent(partial);
        }
      } catch { /* ignore */ }

      if (!sController.signal.aborted) {
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`, role: 'assistant', content: response,
          timestamp: Date.now(),
          suggestions: getSmartSuggestions('general', grade),
          feedback: null, mode: 'normal',
        };
        setMessages(prev => [...prev, aiMsg]);
      }

      setStreamingContent('');
      setIsTyping(false);
      streamAbortRef.current = null;
      thinkingAbortRef.current = null;
      setTimeout(() => setThinkingProcess(null), 500);
      return;
    }

    // ---- 大文件模式（用户上传了文档文件）----
    if (filesToSend.length > 0) {
      const response = generateFileResponse(filesToSend, text.trim(), grade, messages);

      // 使用文件专用思考过程
      const fileThinking = generateFileThinkingProcess();
      setThinkingProcess(fileThinking);
      setThinkingCollapsed(false);

      const tController = new AbortController();
      thinkingAbortRef.current = tController;

      try {
        for await (const updated of streamThinkingProcess(fileThinking, () => {})) {
          if (tController.signal.aborted) break;
          setThinkingProcess(updated);
        }
      } catch { /* ignore */ }

      if (!tController.signal.aborted) {
        await new Promise(resolve => setTimeout(resolve, 300));
      }
      if (!tController.signal.aborted) {
        setThinkingCollapsed(true);
      }

      // 流式回复
      const sController = new AbortController();
      streamAbortRef.current = sController;

      try {
        for await (const partial of streamResponse(response, 5, 22)) {
          if (sController.signal.aborted) break;
          setStreamingContent(partial);
        }
      } catch { /* ignore */ }

      if (!sController.signal.aborted) {
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`, role: 'assistant', content: response,
          timestamp: Date.now(),
          suggestions: getSmartSuggestions('general', grade),
          feedback: null, mode: 'normal',
        };
        setMessages(prev => [...prev, aiMsg]);
      }

      setStreamingContent('');
      setIsTyping(false);
      streamAbortRef.current = null;
      thinkingAbortRef.current = null;
      setTimeout(() => setThinkingProcess(null), 500);
      return;
    }

    // ---- 摄像头拍照模式（用户通过摄像头拍了照片）----
    if (imagesToSend.length > 0 && imagesToSend.some(img => img.source === 'camera')) {
      const response = generateCameraPhotoResponse(imagesToSend, text.trim(), grade, messages);

      const camThinking = generateCameraPhotoThinkingProcess();
      setThinkingProcess(camThinking);
      setThinkingCollapsed(false);

      const tController = new AbortController();
      thinkingAbortRef.current = tController;

      try {
        for await (const updated of streamThinkingProcess(camThinking, () => {})) {
          if (tController.signal.aborted) break;
          setThinkingProcess(updated);
        }
      } catch { /* ignore */ }

      if (!tController.signal.aborted) {
        await new Promise(resolve => setTimeout(resolve, 300));
      }
      if (!tController.signal.aborted) {
        setThinkingCollapsed(true);
      }

      const sController = new AbortController();
      streamAbortRef.current = sController;

      try {
        for await (const partial of streamResponse(response, 5, 22)) {
          if (sController.signal.aborted) break;
          setStreamingContent(partial);
        }
      } catch { /* ignore */ }

      if (!sController.signal.aborted) {
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`, role: 'assistant', content: response,
          timestamp: Date.now(),
          suggestions: getSmartSuggestions('general', grade),
          feedback: null, mode: 'normal',
        };
        setMessages(prev => [...prev, aiMsg]);
      }

      setStreamingContent('');
      setIsTyping(false);
      streamAbortRef.current = null;
      thinkingAbortRef.current = null;
      setTimeout(() => setThinkingProcess(null), 500);
      return;
    }

    // ---- 摄像头录像模式（用户通过摄像头录了视频）----
    if (videosToSend.length > 0) {
      const response = generateVideoResponse(videosToSend, text.trim(), grade, messages);

      const vidThinking = generateVideoThinkingProcess();
      setThinkingProcess(vidThinking);
      setThinkingCollapsed(false);

      const tController = new AbortController();
      thinkingAbortRef.current = tController;

      try {
        for await (const updated of streamThinkingProcess(vidThinking, () => {})) {
          if (tController.signal.aborted) break;
          setThinkingProcess(updated);
        }
      } catch { /* ignore */ }

      if (!tController.signal.aborted) {
        await new Promise(resolve => setTimeout(resolve, 300));
      }
      if (!tController.signal.aborted) {
        setThinkingCollapsed(true);
      }

      const sController = new AbortController();
      streamAbortRef.current = sController;

      try {
        for await (const partial of streamResponse(response, 5, 22)) {
          if (sController.signal.aborted) break;
          setStreamingContent(partial);
        }
      } catch { /* ignore */ }

      if (!sController.signal.aborted) {
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`, role: 'assistant', content: response,
          timestamp: Date.now(),
          suggestions: getSmartSuggestions('general', grade),
          feedback: null, mode: 'normal',
        };
        setMessages(prev => [...prev, aiMsg]);
      }

      setStreamingContent('');
      setIsTyping(false);
      streamAbortRef.current = null;
      thinkingAbortRef.current = null;
      setTimeout(() => setThinkingProcess(null), 500);
      return;
    }

    // ---- 正常模式 ----
    const intent = detectIntent(text.trim(), messages, grade);
    const fullResponse = generateResponse(text.trim(), intent, grade, messages);

    // 检测是否触发特殊模式
    if (intent.category === 'mock_interview' && !interviewSession?.active) {
      let interviewRole = 'general';
      const lower = text.trim().toLowerCase();
      if (lower.includes('技术')) interviewRole = 'technical';
      else if (lower.includes('产品')) interviewRole = 'product';
      else if (lower.includes('hr') || lower.includes('人事')) interviewRole = 'hr';

      const { session, greeting } = startInterview(interviewRole, grade);
      setInterviewSession(session);
      setChatMode('interview');

      await runThinkingThenStream(greeting, 'mock_interview', text.trim(), (controller) => {
        if (!controller.signal.aborted) {
          const aiMsg: ChatMessage = {
            id: `ai-${Date.now()}`, role: 'assistant', content: greeting,
            timestamp: Date.now(), feedback: null, mode: 'interview',
          };
          setMessages(prev => [...prev, aiMsg]);
        }
      });
      return;
    }

    if (intent.category === 'resume_review') {
      setChatMode('resume_review');
    } else if (intent.category === 'daily_checkin') {
      setChatMode('daily_checkin');
    }

    const smartSuggestions = getSmartSuggestions(intent.category, grade);

    await runThinkingThenStream(fullResponse, intent.category, text.trim(), (controller) => {
      if (!controller.signal.aborted) {
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`, role: 'assistant', content: fullResponse,
          timestamp: Date.now(), suggestions: smartSuggestions,
          feedback: null, mode: chatMode,
        };
        setMessages(prev => [...prev, aiMsg]);
      }
    });
  }, [isTyping, messages, grade, chatMode, interviewSession, pendingImages, pendingFiles, pendingVideos, runThinkingThenStream]);

  const handleSend = () => {
    if (isTyping) return;
    if (!input.trim() && pendingImages.length === 0 && pendingFiles.length === 0 && pendingVideos.length === 0) return;
    sendMessage(input);
  };
  const handleQuickQuestion = (q: string) => sendMessage(q);
  const handleQuickAction = (action: QuickAction) => sendMessage(action.trigger);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  // ==================== 摄像头处理 ====================
  const handleCameraCapture = useCallback((images: ImageAttachment[]) => {
    setPendingImages(prev => [...prev, ...images].slice(0, 4));
  }, []);

  const handleCameraRecord = useCallback((videos: VideoAttachment[]) => {
    setPendingVideos(prev => [...prev, ...videos].slice(0, 3));
  }, []);

  // ==================== 视频通话处理 ====================
  const handleVideoCallEnd = useCallback((transcript: VideoCallMessage[], duration: number) => {
    setShowVideoCall(false);
    setChatMode('normal');

    const minutes = Math.floor(duration / 60);
    const seconds = Math.floor(duration % 60);
    const timeStr = minutes > 0 ? `${minutes}分${seconds}秒` : `${seconds}秒`;

    // 生成通话摘要
    const summary = transcript
      .filter(m => m.speaker === 'ai')
      .slice(-3)
      .map(m => `> ${m.content.length > 80 ? m.content.slice(0, 80) + '...' : m.content}`)
      .join('\n');

    const callSummary: ChatMessage = {
      id: `call-summary-${Date.now()}`,
      role: 'assistant',
      content: `📹 **视频通话结束**

通话时长：${timeStr}
通话消息：${transcript.length} 条

**📋 通话要点回顾：**
${summary || '> 进行了一次愉快的交流~'}

---
有需要深入讨论的话题吗？我可以继续帮你分析！`,
      timestamp: Date.now(),
      suggestions: getSmartSuggestions('general', grade),
      feedback: null,
      mode: 'normal',
      callTranscript: transcript,
    };
    setMessages(prev => [...prev, callSummary]);
  }, [grade]);

  const removeVideo = useCallback((vidId: string) => {
    setPendingVideos(prev => prev.filter(v => v.id !== vidId));
  }, []);

  // ==================== 退出特殊模式 ====================
  const exitMode = () => {
    if (chatMode === 'interview') {
      const exitMsg: ChatMessage = {
        id: `ai-${Date.now()}`, role: 'assistant',
        content: `⏹️ **模拟面试已终止**

你已经回答了 ${interviewSession?.answers.length || 0} 道题。随时可以重新开始！

需要我帮你做其他事情吗？`,
        timestamp: Date.now(), suggestions: getSmartSuggestions('general', grade),
        feedback: null, mode: 'normal',
      };
      setMessages(prev => [...prev, exitMsg]);
    }
    setChatMode('normal');
    setInterviewSession(null);
  };

  // ==================== 反馈 ====================
  const handleFeedback = (msgId: string, type: 'like' | 'dislike') => {
    setMessages(prev => prev.map(m =>
      m.id === msgId ? { ...m, feedback: m.feedback === type ? null : type } : m
    ));
    setShowFeedback(type === 'dislike' ? msgId : null);
  };

  const submitFeedbackReason = (msgId: string, reason: string) => {
    setMessages(prev => prev.map(m =>
      m.id === msgId ? { ...m, feedbackReason: reason } : m
    ));
    setShowFeedback(null);
  };

  const handleCopy = async (content: string, msgId: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(msgId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch { /* ignore */ }
  };

  // ==================== 语音朗读 (TTS) ====================
  const getFemaleVoice = useCallback((): SpeechSynthesisVoice | null => {
    const synth = window.speechSynthesis;
    if (!synth) return null;
    const voices = synth.getVoices();
    // 优先选择中文女声
    const preferredVoices = [
      'Microsoft Huihui',        // Windows 中文女声
      'Google 普通话（中国大陆）',  // Chrome 中文女声
      'zh-CN',
    ];
    for (const pref of preferredVoices) {
      const voice = voices.find(v =>
        v.name.includes(pref) ||
        (v.lang.startsWith('zh-CN') && v.name.toLowerCase().includes('female'))
      );
      if (voice) return voice;
    }
    // 备选：任意中文女声
    const zhFemale = voices.find(v =>
      v.lang.startsWith('zh-CN') &&
      (v.name.includes('Female') || v.name.includes('女') || v.name.toLowerCase().includes('woman'))
    );
    if (zhFemale) return zhFemale;
    // 兜底：任意中文语音
    const zhAny = voices.find(v => v.lang.startsWith('zh-CN') || v.lang.startsWith('zh-TW') || v.lang.startsWith('zh-HK'));
    return zhAny || null;
  }, []);

  const speakMessage = useCallback((content: string, msgId: string) => {
    const synth = window.speechSynthesis;
    if (!synth) {
      console.warn('浏览器不支持语音合成');
      return;
    }

    // 如果正在播放同一条消息，则停止
    if (speakingMsgId === msgId) {
      synth.cancel();
      setSpeakingMsgId(null);
      utteranceRef.current = null;
      synthRef.current = null;
      return;
    }

    // 停止当前播放
    synth.cancel();

    // 清理 HTML 标签，提取纯文本用于朗读
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const plainText = (tempDiv.textContent || tempDiv.innerText || '').trim();
    if (!plainText) return;

    const utterance = new SpeechSynthesisUtterance(plainText);
    const voice = getFemaleVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = 'zh-CN';
    utterance.rate = 1.0;   // 正常语速
    utterance.pitch = 1.2;  // 稍微提高音调，更接近女声
    utterance.volume = 1.0;

    utterance.onstart = () => {
      setSpeakingMsgId(msgId);
      synthRef.current = synth;
      utteranceRef.current = utterance;
    };

    utterance.onend = () => {
      setSpeakingMsgId(null);
      utteranceRef.current = null;
      synthRef.current = null;
    };

    utterance.onerror = (e) => {
      // 忽略用户主动中断的错误
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        console.warn('语音合成错误:', e.error);
      }
      setSpeakingMsgId(null);
      utteranceRef.current = null;
      synthRef.current = null;
    };

    synth.speak(utterance);
  }, [speakingMsgId, getFemaleVoice]);

  // 组件卸载时停止语音
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  const handleClear = () => {
    setMessages([]); setInput(''); setStreamingContent('');
    setShowClearConfirm(false); setChatMode('normal');
    setInterviewSession(null); setShowQuickActions(true);
    setThinkingProcess(null); setPendingImages([]); setPendingFiles([]); setPendingVideos([]);
    localStorage.removeItem(`${STORAGE_KEY}_${grade}`);
    hasInitialized.current = false;
  };

  // ==================== 图片上传处理 ====================
  const addImages = useCallback(async (files: FileList | File[]) => {
    const remaining = MAX_IMAGE_COUNT - pendingImages.length;
    if (remaining <= 0) {
      alert(`最多只能上传 ${MAX_IMAGE_COUNT} 张图片`);
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remaining);
    const newImages: ImageAttachment[] = [];

    for (const file of filesToProcess) {
      try {
        const img = await readFileAsDataUrl(file);
        newImages.push(img);
      } catch (err) {
        alert(err instanceof Error ? err.message : '图片处理失败');
      }
    }

    if (newImages.length > 0) {
      setPendingImages(prev => [...prev, ...newImages].slice(0, MAX_IMAGE_COUNT));
    }
  }, [pendingImages.length]);

  const removeImage = useCallback((imgId: string) => {
    setPendingImages(prev => prev.filter(img => img.id !== imgId));
  }, []);

  // ==================== 文件上传处理 ====================
  const addFiles = useCallback(async (fileList: FileList | File[]) => {
    const remaining = MAX_FILE_COUNT - pendingFiles.length;
    if (remaining <= 0) {
      alert(`最多只能上传 ${MAX_FILE_COUNT} 个文件`);
      return;
    }

    const filesToProcess = Array.from(fileList).slice(0, remaining);
    const newFiles: FileAttachment[] = [];

    for (const file of filesToProcess) {
      // 检查文件大小
      if (file.size > MAX_FILE_SIZE) {
        alert(`文件"${file.name}"过大（${(file.size / 1024 / 1024).toFixed(1)}MB），请选择小于 50MB 的文件`);
        continue;
      }

      const mimeType = file.type || getMimeType(file.name);

      // 检查是否为图片（图片用图片处理器）
      if (mimeType.startsWith('image/')) continue;

      // 检查是否为支持的文件类型
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const isAllowedExt = ext in EXT_MIME_MAP;
      const isAllowedMime = ALLOWED_FILE_TYPES.includes(mimeType);

      if (!isAllowedExt && !isAllowedMime) {
        alert(`不支持的文件格式：${file.name}。支持 PDF、Word、TXT、Markdown、CSV、JSON、Excel、PPT 等`);
        continue;
      }

      try {
        let textContent: string | undefined;
        let dataUrl: string | undefined;
        let wordCount: number | undefined;
        let pageCount: number | undefined;

        // 对于可读文本类型，提取文本内容
        if (isReadableTextType(mimeType, file.name)) {
          textContent = await readFileAsText(file);
          wordCount = estimateWordCount(textContent);
        } else if (file.size < 5 * 1024 * 1024) {
          // 小文件生成dataUrl用于预览
          dataUrl = await readFileAsDataUrlGeneric(file);
        }

        // 对于PDF/Word等，估算页数
        if (['pdf', 'doc', 'docx', 'ppt', 'pptx'].includes(ext)) {
          if (textContent) {
            pageCount = estimatePageCount(textContent);
          }
        }

        newFiles.push({
          id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          fileName: file.name,
          fileSize: file.size,
          fileType: mimeType,
          textContent,
          dataUrl,
          wordCount,
          pageCount,
        });
      } catch (err) {
        alert(err instanceof Error ? err.message : '文件处理失败');
      }
    }

    if (newFiles.length > 0) {
      setPendingFiles(prev => [...prev, ...newFiles].slice(0, MAX_FILE_COUNT));
    }
  }, [pendingFiles.length]);

  const removeFile = useCallback((fileId: string) => {
    setPendingFiles(prev => prev.filter(f => f.id !== fileId));
  }, []);

  // 剪贴板粘贴
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    const imageFiles: File[] = [];
    const docFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) imageFiles.push(file);
      }
    }

    if (imageFiles.length > 0) {
      e.preventDefault();
      addImages(imageFiles);
    }
    if (docFiles.length > 0) {
      e.preventDefault();
      addFiles(docFiles);
    }
  }, [addImages, addFiles]);

  // 拖拽上传
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      const imageFiles: File[] = [];
      const docFiles: File[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const mimeType = file.type || getMimeType(file.name);
        if (mimeType.startsWith('image/')) {
          imageFiles.push(file);
        } else if (isDocumentFile(mimeType, file.name)) {
          docFiles.push(file);
        }
      }
      if (imageFiles.length > 0) addImages(imageFiles);
      if (docFiles.length > 0) addFiles(docFiles);
    }
  }, [addImages, addFiles]);

  // 图片文件选择
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      addImages(files);
    }
    // Reset input so the same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [addImages]);

  // 文档文件选择
  const handleDocSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      addFiles(files);
    }
    if (docInputRef.current) docInputRef.current.value = '';
  }, [addFiles]);

  const handleExport = () => {
    const text = messages
      .map(m => `[${m.role === 'user' ? '我' : 'AI成长伙伴'}] ${new Date(m.timestamp).toLocaleString()}\n${m.content}\n`)
      .join('\n---\n\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `鹅厂成长伙伴-对话记录-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const MAX_INPUT_LENGTH = chatMode === 'resume_review' ? 3000 : 500;
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (val.length <= MAX_INPUT_LENGTH) setInput(val);
  };

  // ==================== 渲染 ====================

  const modeIndicator = () => {
    if (chatMode === 'interview') return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-600 text-xs">
        <Target className="w-3 h-3" />
        <span>模拟面试中 · 第{interviewSession ? interviewSession.questionIndex + 1 : 0}/{interviewSession?.totalQuestions || 0}题</span>
        <button onClick={exitMode} className="ml-1 hover:text-orange-800 cursor-pointer"><X className="w-3 h-3" /></button>
      </div>
    );
    if (chatMode === 'resume_review') return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 text-xs">
        <FileSearch className="w-3 h-3" />
        <span>简历诊断中 · 请粘贴简历内容</span>
        <button onClick={() => setChatMode('normal')} className="ml-1 hover:text-indigo-800 cursor-pointer"><X className="w-3 h-3" /></button>
      </div>
    );
    if (chatMode === 'daily_checkin') return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-600 text-xs">
        <CalendarCheck className="w-3 h-3" />
        <span>每日打卡 · 分享你的思考</span>
        <button onClick={() => setChatMode('normal')} className="ml-1 hover:text-teal-800 cursor-pointer"><X className="w-3 h-3" /></button>
      </div>
    );
    if (chatMode === 'video_call') return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-purple-600 text-xs">
        <Video className="w-3 h-3" />
        <span>视频通话中</span>
      </div>
    );
    return null;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] max-w-3xl mx-auto">
      {/* Chat Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">AI 成长伙伴</h2>
            <p className="text-xs text-muted-foreground">
              {isTyping ? '正在思考...' : chatMode !== 'normal' ? '特殊模式' : '随时在线，陪你探索成长'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {modeIndicator()}
          {messages.length > 0 && (
            <div className="flex items-center gap-1">
              <button onClick={handleExport} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer" title="导出对话">
                <Download className="w-4 h-4" />
              </button>
              <div className="relative">
                <button onClick={() => setShowClearConfirm(!showClearConfirm)} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer" title="清除对话">
                  <Trash2 className="w-4 h-4" />
                </button>
                {showClearConfirm && (
                  <div className="absolute right-0 top-10 bg-popover border border-border rounded-xl p-3 shadow-lg z-10 w-48">
                    <p className="text-xs text-muted-foreground mb-2">确定要清除所有对话记录吗？</p>
                    <div className="flex gap-2">
                      <button onClick={handleClear} className="flex-1 text-xs px-3 py-1.5 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors cursor-pointer">确认清除</button>
                      <button onClick={() => setShowClearConfirm(false)} className="flex-1 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted transition-colors cursor-pointer">取消</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scroll-smooth">
        {/* 空状态 */}
        {messages.length === 0 && !isTyping && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4 opacity-60">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">开始和AI成长伙伴对话吧</p>
              <p className="text-xs text-muted-foreground mt-1">
                任何关于职业规划、岗位了解、面试准备的问题都可以问我
              </p>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id}>
            <div className={`flex gap-3 animate-slide-up ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                msg.role === 'user' ? 'bg-gradient-to-br from-primary to-secondary' : 'bg-gradient-to-br from-accent to-orange-400'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
              </div>

              <div className={`max-w-[78%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user' ? 'chat-bubble-user' : `chat-bubble-ai shadow-sm ${speakingMsgId === msg.id ? 'speaking' : ''}`
                }`}>
                  {msg.role === 'assistant' ? (
                    <div className="ai-markdown-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
                  ) : (
                    <div>
                      {/* 用户上传的图片 */}
                      {msg.images && msg.images.length > 0 && (
                        <div className={`grid gap-2 mb-2 ${msg.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                          {msg.images.map(img => (
                            <div key={img.id} className="relative group rounded-lg overflow-hidden bg-white/20">
                              <img
                                src={img.dataUrl}
                                alt={img.fileName}
                                className="w-full max-w-[240px] max-h-[200px] object-cover rounded-lg"
                                loading="lazy"
                              />
                              <div className="absolute bottom-0 left-0 right-0 bg-black/40 px-2 py-0.5 text-[10px] text-white truncate opacity-0 group-hover:opacity-100 transition-opacity">
                                {img.fileName} · {(img.fileSize / 1024).toFixed(0)}KB
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      {/* 用户上传的文件 */}
                      {msg.files && msg.files.length > 0 && (
                        <div className="space-y-1.5 mb-2">
                          {msg.files.map(f => (
                            <div key={f.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/15 text-white/90 text-xs">
                              <FileText className="w-3.5 h-3.5 flex-shrink-0" />
                              <span className="truncate flex-1">{f.fileName}</span>
                              <span className="text-white/50 flex-shrink-0">
                                {f.fileSize > 1024 * 1024
                                  ? `${(f.fileSize / 1024 / 1024).toFixed(1)}MB`
                                  : `${(f.fileSize / 1024).toFixed(0)}KB`}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      {/* 用户录制的视频 */}
                      {msg.videos && msg.videos.length > 0 && (
                        <div className="space-y-1.5 mb-2">
                          {msg.videos.map(v => (
                            <div key={v.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/15 text-white/90 text-xs">
                              <Video className="w-3.5 h-3.5 flex-shrink-0" />
                              <span className="truncate flex-1">{v.fileName}</span>
                              <span className="text-white/50 flex-shrink-0">
                                {v.duration ? `${Math.floor(v.duration)}秒` : ''}
                              </span>
                              {v.thumbnail && (
                                <img src={v.thumbnail} alt="thumb" className="w-10 h-6 rounded object-cover flex-shrink-0" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      {msg.content && <span className="whitespace-pre-wrap">{msg.content}</span>}
                    </div>
                  )}
                  {msg.status === 'error' && (
                    <span className="text-red-400 text-xs mt-1 block">⚠️ 回复生成失败，请重试</span>
                  )}
                </div>

                {/* 操作按钮 */}
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-1 mt-1 px-1">
                    <button onClick={() => speakMessage(msg.content, msg.id)}
                      className={`p-1 rounded-md transition-colors cursor-pointer ${speakingMsgId === msg.id ? 'text-primary bg-primary/10' : 'text-muted-foreground/50 hover:text-muted-foreground hover:bg-muted'}`}
                      title={speakingMsgId === msg.id ? '停止朗读' : '语音朗读'}>
                      {speakingMsgId === msg.id ? (
                        <span className="flex items-center gap-0.5">
                          <Volume2 className="w-3 h-3 animate-pulse" />
                          <span className="text-[9px] font-medium">朗读中</span>
                        </span>
                      ) : (
                        <Volume2 className="w-3 h-3" />
                      )}
                    </button>
                    <button onClick={() => handleCopy(msg.content, msg.id)}
                      className={`p-1 rounded-md transition-colors cursor-pointer ${copiedId === msg.id ? 'text-green-500 bg-green-50' : 'text-muted-foreground/50 hover:text-muted-foreground hover:bg-muted'}`}
                      title="复制">
                      {copiedId === msg.id ? <span className="text-[10px] font-medium px-1">已复制</span> : <Copy className="w-3 h-3" />}
                    </button>
                    <button onClick={() => handleFeedback(msg.id, 'like')}
                      className={`p-1 rounded-md transition-colors cursor-pointer ${msg.feedback === 'like' ? 'text-green-500 bg-green-50' : 'text-muted-foreground/50 hover:text-muted-foreground hover:bg-muted'}`}
                      title="有帮助">
                      <ThumbsUp className="w-3 h-3" />
                    </button>
                    <button onClick={() => handleFeedback(msg.id, 'dislike')}
                      className={`p-1 rounded-md transition-colors cursor-pointer ${msg.feedback === 'dislike' ? 'text-red-500 bg-red-50' : 'text-muted-foreground/50 hover:text-muted-foreground hover:bg-muted'}`}
                      title="不够好">
                      <ThumbsDown className="w-3 h-3" />
                    </button>
                    {showFeedback === msg.id && (
                      <div className="flex items-center gap-1 ml-2">
                        <span className="text-[10px] text-muted-foreground">哪里不够好？</span>
                        {['不够详细', '不够准确', '不相关'].map(reason => (
                          <button key={reason} onClick={() => submitFeedbackReason(msg.id, reason)}
                            className="text-[10px] px-2 py-0.5 rounded-full border border-border hover:bg-muted transition-colors cursor-pointer">{reason}</button>
                        ))}
                      </div>
                    )}
                    <span className="text-[10px] text-muted-foreground/40 ml-auto">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                )}

                {/* Quick Suggestions */}
                {msg.role === 'assistant' && msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {msg.suggestions.map((q, i) => (
                      <button key={i} onClick={() => handleQuickQuestion(q)} disabled={isTyping}
                        className="text-xs px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">{q}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* 思考过程 + 流式回复 */}
        {isTyping && (
          <div className="flex gap-3 animate-slide-up">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-orange-400 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="max-w-[78%] min-w-0 flex-1 space-y-2">
              {/* 思考过程 */}
              {thinkingProcess && (
                <ThinkingProcessDisplay
                  thinking={thinkingProcess}
                  collapsed={thinkingCollapsed}
                  onToggle={() => setThinkingCollapsed(!thinkingCollapsed)}
                />
              )}

              {/* 流式回复内容 */}
              {streamingContent ? (
                <div className="chat-bubble-ai px-4 py-3 shadow-sm">
                  <div className="ai-markdown-content text-sm" dangerouslySetInnerHTML={{ __html: renderMarkdown(streamingContent) }} />
                  <span className="inline-block w-1.5 h-4 bg-primary/60 ml-0.5 animate-pulse align-middle" />
                </div>
              ) : !thinkingProcess ? (
                <div className="chat-bubble-ai px-4 py-3 shadow-sm">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-primary/40 animate-typing-dot" />
                    <span className="w-2 h-2 rounded-full bg-primary/40 animate-typing-dot" style={{ animationDelay: '0.2s' }} />
                    <span className="w-2 h-2 rounded-full bg-primary/40 animate-typing-dot" style={{ animationDelay: '0.4s' }} />
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 快捷操作卡片 (仅空状态时显示) */}
      {showQuickActions && messages.length <= 1 && (
        <div className="mb-4">
          <p className="text-xs text-muted-foreground mb-2">试试这些功能：</p>
          <div className="grid grid-cols-3 gap-2">
            {quickActions.map(action => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  onClick={() => handleQuickAction(action)}
                  disabled={isTyping}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/[0.02] transition-all cursor-pointer disabled:opacity-40 group"
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ backgroundColor: `${action.color}15` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: action.color }} />
                  </div>
                  <span className="text-xs font-medium text-foreground">{action.label}</span>
                  <span className="text-[10px] text-muted-foreground">{action.description}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div
        className={`space-y-2 ${isDragging ? 'ring-2 ring-primary/30 rounded-2xl' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onPaste={handlePaste}
      >
        {/* 拖拽提示遮罩 */}
        {isDragging && (
          <div className="flex items-center justify-center gap-2 py-8 bg-primary/[0.03] border-2 border-dashed border-primary/30 rounded-2xl text-sm text-primary/70">
            <Paperclip className="w-5 h-5" />
            <span>释放以添加图片或文件</span>
          </div>
        )}

        {/* 待发送图片预览 */}
        {pendingImages.length > 0 && !isDragging && (
          <div className="flex gap-2 flex-wrap">
            {pendingImages.map(img => (
              <div key={img.id} className="relative group w-16 h-16 rounded-lg overflow-hidden border border-border">
                <img src={img.dataUrl} alt={img.fileName} className="w-full h-full object-cover" />
                <button
                  onClick={() => removeImage(img.id)}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {pendingImages.length < MAX_IMAGE_COUNT && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-16 h-16 rounded-lg border-2 border-dashed border-border hover:border-primary/40 flex items-center justify-center text-muted-foreground/40 hover:text-primary/60 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* 待发送文件预览 */}
        {pendingFiles.length > 0 && !isDragging && (
          <div className="space-y-1.5">
            {pendingFiles.map(f => (
              <div key={f.id} className="file-preview-item flex items-center gap-3 px-3 py-2 rounded-xl border border-border bg-muted/30 group">
                <div className="file-preview-icon w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{f.fileName}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {f.fileSize > 1024 * 1024
                      ? `${(f.fileSize / 1024 / 1024).toFixed(1)} MB`
                      : `${(f.fileSize / 1024).toFixed(0)} KB`}
                    {f.wordCount ? ` · ${f.wordCount} 字` : ''}
                    {f.pageCount ? ` · 约 ${f.pageCount} 页` : ''}
                  </p>
                </div>
                <button
                  onClick={() => removeFile(f.id)}
                  className="w-5 h-5 rounded-full bg-destructive/10 text-destructive flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer flex-shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {pendingFiles.length < MAX_FILE_COUNT && (
              <button
                onClick={() => docInputRef.current?.click()}
                className="w-full py-2 rounded-xl border-2 border-dashed border-border hover:border-primary/40 flex items-center justify-center gap-2 text-xs text-muted-foreground/60 hover:text-primary/60 transition-colors cursor-pointer"
              >
                <File className="w-3.5 h-3.5" />
                <span>添加更多文件（最多{MAX_FILE_COUNT}个，≤50MB）</span>
              </button>
            )}
          </div>
        )}

        {/* 待发送视频预览 */}
        {pendingVideos.length > 0 && !isDragging && (
          <div className="space-y-1.5">
            {pendingVideos.map(v => (
              <div key={v.id} className="file-preview-item flex items-center gap-3 px-3 py-2 rounded-xl border border-purple-200 bg-purple-50/30 group">
                <div className="file-preview-icon w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <Video className="w-4 h-4 text-purple-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{v.fileName}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {v.fileSize > 1024 * 1024
                      ? `${(v.fileSize / 1024 / 1024).toFixed(1)} MB`
                      : `${(v.fileSize / 1024).toFixed(0)} KB`}
                    {v.duration ? ` · ${Math.floor(v.duration)}秒` : ''}
                    {v.source === 'camera' ? ' · 摄像头录制' : ''}
                  </p>
                </div>
                {v.thumbnail && (
                  <img src={v.thumbnail} alt="video thumb" className="w-12 h-8 rounded object-cover flex-shrink-0" />
                )}
                <button
                  onClick={() => removeVideo(v.id)}
                  className="w-5 h-5 rounded-full bg-destructive/10 text-destructive flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer flex-shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {input.length > MAX_INPUT_LENGTH * 0.8 && (
          <div className="flex justify-end">
            <span className={`text-[10px] ${input.length >= MAX_INPUT_LENGTH ? 'text-destructive' : 'text-muted-foreground'}`}>
              {input.length}/{MAX_INPUT_LENGTH}
            </span>
          </div>
        )}

        <div className={`flex items-center gap-2 bg-white rounded-2xl border transition-all p-1.5 shadow-sm ${
          isDragging ? 'border-primary/30' : 'border-border focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/30'
        }`}>
          {/* 上传图片按钮 */}
          {chatMode !== 'resume_review' && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp,image/bmp"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isTyping || pendingImages.length >= MAX_IMAGE_COUNT}
                className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground/60 hover:text-primary hover:bg-primary/5 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                title="上传图片（支持粘贴/拖拽）"
              >
                <ImagePlus className="w-4 h-4" />
              </button>
            </>
          )}

          {/* 上传文件按钮 */}
          {chatMode !== 'resume_review' && (
            <>
              <input
                ref={docInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt,.md,.markdown,.csv,.json,.html,.htm,.xls,.xlsx,.ppt,.pptx,.log,.xml,.yaml,.yml,.ini,.cfg,.conf,.sh,.py,.js,.ts,.java,.cpp,.c,.h,.go,.rs,.sql"
                multiple
                className="hidden"
                onChange={handleDocSelect}
              />
              <button
                onClick={() => docInputRef.current?.click()}
                disabled={isTyping || pendingFiles.length >= MAX_FILE_COUNT}
                className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground/60 hover:text-accent hover:bg-accent/5 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                title="上传文件（PDF/Word/TXT等，支持拖拽）"
              >
                <File className="w-4 h-4" />
              </button>
            </>
          )}

          {/* 摄像头拍照按钮 */}
          {chatMode !== 'resume_review' && chatMode !== 'interview' && (
            <button
              onClick={() => setShowCamera(true)}
              disabled={isTyping}
              className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground/60 hover:text-green-500 hover:bg-green-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              title="打开摄像头拍照/录像"
            >
              <Camera className="w-4 h-4" />
            </button>
          )}

          {/* 视频通话按钮 */}
          {chatMode === 'normal' && (
            <button
              onClick={() => {
                setChatMode('video_call');
                setShowVideoCall(true);
              }}
              disabled={isTyping}
              className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground/60 hover:text-purple-500 hover:bg-purple-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              title="与AI视频通话"
            >
              <Video className="w-4 h-4" />
            </button>
          )}

          {chatMode === 'resume_review' ? (
            <textarea
              value={input}
              onChange={handleInputChange as unknown as React.ChangeEventHandler<HTMLTextAreaElement>}
              onKeyDown={handleKeyDown}
              placeholder="请粘贴你的简历内容（纯文本）..."
              disabled={isTyping}
              maxLength={MAX_INPUT_LENGTH}
              rows={3}
              className="flex-1 bg-transparent px-3 py-2 text-sm outline-none text-foreground placeholder:text-muted-foreground/60 disabled:opacity-40 resize-none"
            />
          ) : (
            <input
              ref={inputRef as React.RefObject<HTMLInputElement>}
              type="text"
              value={input}
              onChange={handleInputChange as React.ChangeEventHandler<HTMLInputElement>}
              onKeyDown={handleKeyDown}
              placeholder={
                chatMode === 'interview'
                  ? '输入你的回答...'
                  : chatMode === 'daily_checkin'
                  ? '分享你今天的思考和收获...'
                  : isTyping ? 'AI正在回复中...' : '输入你的问题，支持上传图片和文件辅助提问'
              }
              disabled={isTyping}
              maxLength={MAX_INPUT_LENGTH}
              className="flex-1 bg-transparent px-3 py-2 text-sm outline-none text-foreground placeholder:text-muted-foreground/60 disabled:opacity-40"
            />
          )}
          <button
            onClick={handleSend}
            disabled={(!input.trim() && pendingImages.length === 0 && pendingFiles.length === 0 && pendingVideos.length === 0) || isTyping}
            className="flex-shrink-0 w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

        <p className="text-center text-[10px] text-muted-foreground">
          AI回答仅供参考 · 支持📷拍照/录像 · 📹视频通话 · 图片(≤10MB) · 文件(≤50MB)
        </p>
      </div>

      {/* 摄像头弹窗 */}
      {showCamera && (
        <CameraCapture
          onCapture={handleCameraCapture}
          onRecord={handleCameraRecord}
          onClose={() => setShowCamera(false)}
        />
      )}

      {/* 视频通话面板 */}
      {showVideoCall && (
        <VideoCallPanel
          grade={grade}
          onEnd={handleVideoCallEnd}
          onClose={() => {
            setShowVideoCall(false);
            setChatMode('normal');
          }}
        />
      )}
    </div>
  );
}
