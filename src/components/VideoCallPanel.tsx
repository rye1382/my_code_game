import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Phone, PhoneOff, Mic, MicOff, Video, VideoOff, Camera, CameraOff,
  User, Bot, Send, Sparkles, MessageCircle, X, Clock, AlertTriangle,
} from 'lucide-react';
import type { GradeLevel, VideoCallState, VideoCallMessage } from '../types';
import {
  generateVideoCallGreeting,
  generateVideoCallResponse,
  generateVideoCallEnding,
} from '../lib/aiEngine';

interface VideoCallPanelProps {
  grade: GradeLevel;
  onEnd: (transcript: VideoCallMessage[], duration: number) => void;
  onClose: () => void;
}

export default function VideoCallPanel({ grade, onEnd, onClose }: VideoCallPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const aiVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  const [callState, setCallState] = useState<VideoCallState>({
    active: true,
    status: 'connecting',
    localStream: null,
    duration: 0,
    transcript: [],
  });
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [inputText, setInputText] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // 启动本地摄像头
  const startLocalCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: true,
      });

      streamRef.current = mediaStream;
      setCallState(prev => ({ ...prev, localStream: mediaStream }));

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => videoRef.current?.play();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '无法访问摄像头';
      if (msg.includes('NotAllowed') || msg.includes('Permission')) {
        setCameraError('摄像头权限被拒绝，请允许访问后重试');
      } else {
        setCameraError('摄像头启动失败，请检查设备');
      }
    }
  }, []);

  // 初始化通话
  useEffect(() => {
    // 模拟连接过程
    const connectTimer = setTimeout(() => {
      setCallState(prev => ({ ...prev, status: 'connected' }));

      // AI开场白
      const greeting: VideoCallMessage = {
        id: `ai-${Date.now()}`,
        speaker: 'ai',
        content: generateVideoCallGreeting(grade),
        timestamp: Date.now(),
      };
      setCallState(prev => ({
        ...prev,
        transcript: [...prev.transcript, greeting],
      }));
    }, 2000);

    // 启动本地摄像头
    startLocalCamera();

    // 计时器
    timerRef.current = window.setInterval(() => {
      setCallState(prev => ({ ...prev, duration: prev.duration + 1 }));
    }, 1000);

    return () => {
      clearTimeout(connectTimer);
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, [grade, startLocalCamera]);

  // 滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [callState.transcript]);

  // 静音切换
  const toggleMute = useCallback(() => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = isMuted;
      }
    }
    setIsMuted(!isMuted);
  }, [isMuted]);

  // 视频开关
  const toggleVideo = useCallback(() => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = isVideoOff;
      }
    }
    setIsVideoOff(!isVideoOff);
  }, [isVideoOff]);

  // 发送消息
  const handleSend = useCallback(() => {
    if (!inputText.trim() || callState.status !== 'connected') return;

    const userMsg: VideoCallMessage = {
      id: `user-${Date.now()}`,
      speaker: 'user',
      content: inputText.trim(),
      timestamp: Date.now(),
    };

    setCallState(prev => ({
      ...prev,
      transcript: [...prev.transcript, userMsg],
    }));
    setInputText('');

    // 模拟AI思考延迟后回复
    setTimeout(() => {
      const aiResponse = generateVideoCallResponse(
        userMsg.content,
        grade,
        callState.transcript
      );

      const aiMsg: VideoCallMessage = {
        id: `ai-${Date.now()}`,
        speaker: 'ai',
        content: aiResponse,
        timestamp: Date.now(),
      };

      setCallState(prev => ({
        ...prev,
        transcript: [...prev.transcript, aiMsg],
      }));

      // 检测结束通话
      if (/(再见|拜拜|bye|结束|挂断)/i.test(userMsg.content)) {
        setTimeout(() => {
          handleEndCall();
        }, 3000);
      }
    }, 800 + Math.random() * 1200);
  }, [inputText, callState.status, callState.transcript, grade]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // 结束通话
  const handleEndCall = useCallback(() => {
    const ending: VideoCallMessage = {
      id: `ai-ending-${Date.now()}`,
      speaker: 'ai',
      content: generateVideoCallEnding(grade, callState.duration),
      timestamp: Date.now(),
    };

    const finalTranscript = [...callState.transcript, ending];
    setCallState(prev => ({
      ...prev,
      status: 'ended',
      transcript: finalTranscript,
    }));

    // 清理资源
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // 延迟回调，让用户看到结束语
    setTimeout(() => {
      onEnd(finalTranscript, callState.duration);
    }, 2000);
  }, [callState.duration, callState.transcript, grade, onEnd]);

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-950 flex flex-col animate-fade-in">
      {/* 顶部状态栏 */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900/80 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white text-sm font-medium">AI 成长伙伴</h3>
            <p className="text-xs text-white/50">
              {callState.status === 'connecting' ? '连接中...' :
               callState.status === 'connected' ? '通话中' : '通话结束'}
              {' · '}{formatDuration(callState.duration)}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5 text-white/60" />
        </button>
      </div>

      {/* 视频区域 */}
      <div className="flex-1 relative bg-black overflow-hidden">
        {/* AI 视频画面（模拟） */}
        <div className="absolute inset-0 flex items-center justify-center">
          {callState.status === 'connecting' ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center animate-pulse">
                <Bot className="w-12 h-12 text-primary/60" />
              </div>
              <p className="text-white/50 text-sm">正在连接 AI 成长伙伴...</p>
            </div>
          ) : callState.status === 'ended' ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center">
                <PhoneOff className="w-10 h-10 text-white/30" />
              </div>
              <p className="text-white/40 text-sm">通话已结束</p>
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              {/* AI 虚拟形象 */}
              <div className="relative w-full max-w-md aspect-[3/4] flex items-center justify-center">
                <div className="w-40 h-40 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center relative">
                  <div className="absolute inset-4 rounded-full bg-gradient-to-br from-primary/10 to-secondary/10 animate-pulse" />
                  <Bot className="w-20 h-20 text-primary/50" />
                  {/* 说话波纹 */}
                  {callState.status === 'connected' && (
                    <>
                      <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" style={{ animationDuration: '2s' }} />
                      <div className="absolute -inset-2 rounded-full border border-primary/10 animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }} />
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 本地视频画面（小窗） */}
        <div className={`absolute bottom-4 right-4 w-36 h-48 rounded-xl overflow-hidden border-2 border-white/20 shadow-xl transition-opacity ${isVideoOff ? 'bg-gray-800' : ''}`}>
          {!cameraError && !isVideoOff ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-800">
              <CameraOff className="w-8 h-8 text-white/30" />
            </div>
          )}
          <div className="absolute bottom-1 left-1 text-[10px] text-white/80 bg-black/40 px-1.5 py-0.5 rounded">
            你
          </div>
        </div>

        {/* 字幕区域 */}
        {callState.status === 'connected' && callState.transcript.length > 0 && (
          <div className="absolute bottom-4 left-4 right-40 max-h-20 overflow-y-auto">
            {callState.transcript.slice(-1).map(msg => (
              <div
                key={msg.id}
                className={`px-3 py-1.5 rounded-xl text-xs backdrop-blur-sm animate-slide-up ${
                  msg.speaker === 'ai'
                    ? 'bg-primary/20 text-white/90 mr-8'
                    : 'bg-white/10 text-white/80 ml-8 text-right'
                }`}
              >
                {msg.content.length > 80 ? msg.content.slice(0, 80) + '...' : msg.content}
              </div>
            ))}
          </div>
        )}

        {/* 摄像头错误提示 */}
        {cameraError && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-500/20 border border-yellow-500/30">
            <AlertTriangle className="w-4 h-4 text-yellow-500" />
            <span className="text-yellow-200 text-xs">{cameraError}</span>
          </div>
        )}
      </div>

      {/* 聊天面板（可折叠） */}
      {showChat && callState.status === 'connected' && (
        <div className="absolute inset-x-0 bottom-24 max-h-60 bg-gray-900/95 border-t border-white/10 overflow-y-auto">
          <div className="p-3 space-y-2">
            {callState.transcript.map(msg => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.speaker === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.speaker === 'ai'
                    ? 'bg-gradient-to-br from-primary to-secondary'
                    : 'bg-white/10'
                }`}>
                  {msg.speaker === 'ai'
                    ? <Bot className="w-3.5 h-3.5 text-white" />
                    : <User className="w-3.5 h-3.5 text-white/60" />
                  }
                </div>
                <div className={`max-w-[75%] px-3 py-2 rounded-xl text-xs ${
                  msg.speaker === 'ai'
                    ? 'bg-white/5 text-white/80'
                    : 'bg-primary/20 text-white/90'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      {/* 底部控制栏 */}
      <div className="px-4 py-4 bg-gray-900/95 border-t border-white/5">
        {/* 文字输入 */}
        {callState.status === 'connected' && (
          <div className="flex items-center gap-2 mb-3">
            <div className="flex-1 flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2 border border-white/10 focus-within:border-primary/30 transition-colors">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入文字跟AI对话..."
                className="flex-1 bg-transparent text-white text-sm outline-none placeholder:text-white/30"
              />
              <button
                onClick={handleSend}
                disabled={!inputText.trim()}
                className="p-1.5 rounded-lg bg-primary/20 hover:bg-primary/30 text-primary disabled:opacity-30 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              onClick={() => setShowChat(!showChat)}
              className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
                showChat ? 'bg-primary/20 text-primary' : 'bg-white/5 text-white/50 hover:bg-white/10'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 通话控制按钮 */}
        <div className="flex items-center justify-center gap-6">
          {/* 静音 */}
          <button
            onClick={toggleMute}
            disabled={callState.status !== 'connected'}
            className={`flex flex-col items-center gap-1 group cursor-pointer disabled:opacity-30`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              isMuted ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/60 hover:bg-white/20'
            }`}>
              {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </div>
            <span className="text-[10px] text-white/40">{isMuted ? '已静音' : '静音'}</span>
          </button>

          {/* 结束通话 */}
          <button
            onClick={handleEndCall}
            disabled={callState.status === 'ended'}
            className="flex flex-col items-center gap-1 group cursor-pointer disabled:opacity-30"
          >
            <div className="w-14 h-14 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 transition-all shadow-lg shadow-red-500/30">
              <PhoneOff className="w-6 h-6 text-white" />
            </div>
            <span className="text-[10px] text-white/40">结束</span>
          </button>

          {/* 视频开关 */}
          <button
            onClick={toggleVideo}
            disabled={callState.status !== 'connected'}
            className={`flex flex-col items-center gap-1 group cursor-pointer disabled:opacity-30`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              isVideoOff ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/60 hover:bg-white/20'
            }`}>
              {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </div>
            <span className="text-[10px] text-white/40">{isVideoOff ? '已关视频' : '视频'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
