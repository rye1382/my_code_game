import { useState, useRef, useEffect } from 'react';
import type { GradeLevel, ChatMessage } from '../types';
import { aiGreetings, quickQuestions, getAIResponse } from '../data/mockData';
import { Send, Sparkles, User, Bot } from 'lucide-react';

interface AIChatPanelProps {
  grade: GradeLevel;
}

export default function AIChatPanel({ grade }: AIChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasInitialized = useRef(false);

  // 初始化欢迎消息
  useEffect(() => {
    if (!hasInitialized.current) {
      const greeting = aiGreetings[grade] || aiGreetings.freshman;
      setMessages([{
        id: 'greeting',
        role: 'assistant',
        content: greeting,
        timestamp: Date.now(),
        suggestions: quickQuestions[grade] || [],
      }]);
      hasInitialized.current = true;
    }
  }, [grade]);

  // 重置对话（切换年级时）
  useEffect(() => {
    hasInitialized.current = false;
    setMessages([]);
    setInput('');
  }, [grade]);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // 模拟 AI 思考延迟
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));

    const reply = getAIResponse(input.trim());
    const aiMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      content: reply,
      timestamp: Date.now(),
      suggestions: quickQuestions[grade] || [],
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsTyping(false);
  };

  const handleQuickQuestion = (q: string) => {
    setInput(q);
    setTimeout(() => {
      // 直接发送
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: q,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, userMsg]);
      setIsTyping(true);

      setTimeout(() => {
        const reply = getAIResponse(q);
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: reply,
          timestamp: Date.now(),
          suggestions: quickQuestions[grade] || [],
        };
        setMessages(prev => [...prev, aiMsg]);
        setIsTyping(false);
      }, 800 + Math.random() * 1200);
    }, 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] max-w-3xl mx-auto">
      {/* Chat Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="font-semibold text-foreground">AI 成长伙伴</h2>
          <p className="text-xs text-muted-foreground">随时在线，陪你探索成长</p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 animate-slide-up ${
              msg.role === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            {/* Avatar */}
            <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
              msg.role === 'user'
                ? 'bg-gradient-to-br from-primary to-secondary'
                : 'bg-gradient-to-br from-accent to-orange-400'
            }`}>
              {msg.role === 'user'
                ? <User className="w-4 h-4 text-white" />
                : <Bot className="w-4 h-4 text-white" />
              }
            </div>
            {/* Bubble */}
            <div className={`max-w-[75%] ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}>
              <div className={`px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'chat-bubble-user'
                  : 'chat-bubble-ai shadow-sm'
              }`}>
                {msg.content}
              </div>

              {/* Quick Suggestions */}
              {msg.role === 'assistant' && msg.suggestions && msg.suggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {msg.suggestions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleQuickQuestion(q)}
                      className="text-xs px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex gap-3 animate-slide-up">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-orange-400 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="chat-bubble-ai px-4 py-3 shadow-sm">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary/40 animate-typing-dot" />
                <span className="w-2 h-2 rounded-full bg-primary/40 animate-typing-dot" style={{ animationDelay: '0.2s' }} />
                <span className="w-2 h-2 rounded-full bg-primary/40 animate-typing-dot" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="flex items-center gap-2 bg-white rounded-2xl border border-border p-1.5 shadow-sm">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入你的问题..."
          className="flex-1 bg-transparent px-3 py-2 text-sm outline-none text-foreground placeholder:text-muted-foreground/60"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          className="flex-shrink-0 w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      <p className="text-center text-[10px] text-muted-foreground mt-2">
        AI回答仅供参考，具体信息以腾讯官方校招公告为准
      </p>
    </div>
  );
}
