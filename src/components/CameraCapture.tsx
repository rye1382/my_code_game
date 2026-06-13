import { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, CameraOff, X, Video, Image, RotateCcw, Check, StopCircle, Play, Clock, AlertTriangle } from 'lucide-react';
import type { ImageAttachment, VideoAttachment } from '../types';

interface CameraCaptureProps {
  onCapture: (images: ImageAttachment[]) => void;
  onRecord: (videos: VideoAttachment[]) => void;
  onClose: () => void;
}

const MAX_RECORD_DURATION = 60; // 最长录制60秒

export default function CameraCapture({ onCapture, onRecord, onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  const [mode, setMode] = useState<'photo' | 'video'>('photo');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [capturedImages, setCapturedImages] = useState<ImageAttachment[]>([]);
  const [recordedVideos, setRecordedVideos] = useState<VideoAttachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraReady, setCameraReady] = useState(false);

  // 启动摄像头
  const startCamera = useCallback(async (facing: 'user' | 'environment' = 'user') => {
    setError(null);
    setCameraReady(false);
    try {
      // 先停止之前的流
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: true,
      });

      streamRef.current = mediaStream;
      setStream(mediaStream);
      setFacingMode(facing);
      setCameraReady(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '无法访问摄像头';
      if (msg.includes('NotAllowed') || msg.includes('Permission')) {
        setError('摄像头权限被拒绝，请在浏览器设置中允许访问摄像头');
      } else if (msg.includes('NotFound') || msg.includes('Devices')) {
        setError('未检测到摄像头设备');
      } else {
        setError(`摄像头启动失败：${msg}`);
      }
    }
  }, []);

  // 切换前后摄像头
  const toggleCamera = useCallback(() => {
    const newFacing = facingMode === 'user' ? 'environment' : 'user';
    startCamera(newFacing);
  }, [facingMode, startCamera]);

  // 绑定视频流到video元素
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current?.play();
      };
    }
  }, [stream]);

  // 组件挂载时自动启动摄像头
  useEffect(() => {
    startCamera('user');
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      if (recordTimerRef.current) {
        clearInterval(recordTimerRef.current);
      }
    };
  }, [startCamera]);

  // ==================== 拍照功能 ====================

  const takePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const blob = dataURLtoBlob(dataUrl);

    const image: ImageAttachment = {
      id: `cam-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      dataUrl,
      fileName: `camera_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.jpg`,
      fileSize: blob.size,
      width: canvas.width,
      height: canvas.height,
      source: 'camera',
    };

    setCapturedImages(prev => [...prev, image]);

    // 闪光效果
    canvas.style.opacity = '1';
    canvas.classList.add('camera-flash');
    setTimeout(() => {
      canvas.style.opacity = '0';
      canvas.classList.remove('camera-flash');
    }, 150);
  }, []);

  const removeImage = useCallback((imgId: string) => {
    setCapturedImages(prev => prev.filter(img => img.id !== imgId));
  }, []);

  const confirmPhotos = useCallback(() => {
    if (capturedImages.length > 0) {
      onCapture(capturedImages);
    }
    onClose();
  }, [capturedImages, onCapture, onClose]);

  // ==================== 录像功能 ====================

  const startRecording = useCallback(() => {
    if (!streamRef.current) return;

    setRecordedVideos([]);
    chunksRef.current = [];

    // 检查支持的编码格式
    let mimeType = 'video/webm;codecs=vp9';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'video/webm;codecs=vp8';
    }
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'video/webm';
    }
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'video/mp4';
    }

    try {
      const recorder = new MediaRecorder(streamRef.current, {
        mimeType: MediaRecorder.isTypeSupported(mimeType) ? mimeType : undefined,
      });

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'video/webm' });
        const dataUrl = await blobToDataUrl(blob);

        // 生成缩略图
        const thumbnail = await generateVideoThumbnail(dataUrl);

        const video: VideoAttachment = {
          id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          dataUrl,
          fileName: `video_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.webm`,
          fileSize: blob.size,
          duration: recordTime,
          thumbnail,
          width: 640,
          height: 480,
          source: 'camera',
        };

        setRecordedVideos([video]);
        if (recordTimerRef.current) {
          clearInterval(recordTimerRef.current);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(100); // 每100ms收集一次数据
      setIsRecording(true);
      setRecordTime(0);

      // 计时器
      const startTime = Date.now();
      recordTimerRef.current = window.setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        setRecordTime(elapsed);
        if (elapsed >= MAX_RECORD_DURATION) {
          stopRecording();
        }
      }, 100);
    } catch {
      setError('录制功能启动失败，请重试');
    }
  }, [recordTime]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
    }
  }, []);

  const removeVideo = useCallback(() => {
    setRecordedVideos([]);
  }, []);

  const confirmVideo = useCallback(() => {
    if (recordedVideos.length > 0) {
      onRecord(recordedVideos);
    }
    onClose();
  }, [recordedVideos, onRecord, onClose]);

  // ==================== 渲染 ====================

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center animate-fade-in">
      <div className="relative w-full max-w-lg mx-4 bg-gray-900 rounded-2xl overflow-hidden shadow-2xl">

        {/* 顶部栏 */}
        <div className="flex items-center justify-between px-4 py-3 bg-gray-900/95 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-white" />
            <span className="text-white text-sm font-medium">
              {mode === 'photo' ? '拍照' : '录像'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleCamera}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              title="切换摄像头"
            >
              <RotateCcw className="w-4 h-4 text-white/80" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5 text-white/80" />
            </button>
          </div>
        </div>

        {/* 摄像头画面 */}
        <div className="relative bg-black aspect-video">
          {error ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/70">
              <CameraOff className="w-12 h-12" />
              <p className="text-sm text-center px-8">{error}</p>
              <button
                onClick={() => startCamera(facingMode)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-white text-sm cursor-pointer"
              >
                重试
              </button>
            </div>
          ) : !cameraReady ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-white/60 animate-typing-dot" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/60 animate-typing-dot" style={{ animationDelay: '0.2s' }} />
                <span className="w-2.5 h-2.5 rounded-full bg-white/60 animate-typing-dot" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
              />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover opacity-0 pointer-events-none transition-opacity duration-100" />

              {/* 录制指示器 */}
              {isRecording && (
                <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/90">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  <span className="text-white text-xs font-medium">{formatTime(recordTime)}</span>
                </div>
              )}

              {/* 录制时长警告 */}
              {isRecording && recordTime > MAX_RECORD_DURATION - 10 && (
                <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-yellow-500/90">
                  <AlertTriangle className="w-3 h-3 text-white" />
                  <span className="text-white text-[10px] font-medium">
                    {Math.ceil(MAX_RECORD_DURATION - recordTime)}s
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* 模式切换 */}
        <div className="flex items-center justify-center gap-1 px-4 py-3 bg-gray-900/95">
          <button
            onClick={() => { setMode('photo'); stopRecording(); }}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              mode === 'photo'
                ? 'bg-white text-gray-900'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <Image className="w-3.5 h-3.5" />
            拍照
          </button>
          <button
            onClick={() => setMode('video')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              mode === 'video'
                ? 'bg-white text-gray-900'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            录像
          </button>
        </div>

        {/* 拍照模式控制 */}
        {mode === 'photo' && cameraReady && !error && (
          <div className="px-4 py-3 bg-gray-900/95 border-t border-white/10">
            {/* 已拍照片预览 */}
            {capturedImages.length > 0 && (
              <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
                {capturedImages.map(img => (
                  <div key={img.id} className="relative flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden group">
                    <img src={img.dataUrl} alt="captured" className="w-full h-full object-cover" />
                    <button
                      onClick={() => removeImage(img.id)}
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-center gap-4">
              {/* 拍照按钮 */}
              <button
                onClick={takePhoto}
                className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center hover:scale-105 transition-transform cursor-pointer active:scale-95"
              >
                <div className="w-12 h-12 rounded-full bg-white" />
              </button>

              {/* 确认按钮 */}
              {capturedImages.length > 0 && (
                <button
                  onClick={confirmPhotos}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  发送 ({capturedImages.length}张)
                </button>
              )}
            </div>
            <p className="text-center text-[10px] text-white/40 mt-2">
              点击拍照 · 已拍{capturedImages.length}张
            </p>
          </div>
        )}

        {/* 录像模式控制 */}
        {mode === 'video' && cameraReady && !error && (
          <div className="px-4 py-3 bg-gray-900/95 border-t border-white/10">
            {/* 已录视频预览 */}
            {recordedVideos.length > 0 && !isRecording && (
              <div className="mb-3">
                <div className="relative rounded-lg overflow-hidden bg-black aspect-video max-h-32 group">
                  {recordedVideos[0].thumbnail && (
                    <img
                      src={recordedVideos[0].thumbnail}
                      alt="video preview"
                      className="w-full h-full object-cover opacity-60"
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Play className="w-8 h-8 text-white/80" />
                  </div>
                  <div className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60">
                    <Clock className="w-3 h-3 text-white/80" />
                    <span className="text-white text-xs">{formatTime(recordedVideos[0].duration)}</span>
                  </div>
                  <button
                    onClick={removeVideo}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-center gap-4">
              {isRecording ? (
                <button
                  onClick={stopRecording}
                  className="w-16 h-16 rounded-full border-4 border-red-500 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer active:scale-95 animate-pulse"
                >
                  <StopCircle className="w-8 h-8 text-red-500" fill="currentColor" />
                </button>
              ) : (
                <button
                  onClick={startRecording}
                  className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center hover:scale-105 transition-transform cursor-pointer active:scale-95"
                >
                  <div className="w-12 h-12 rounded-full bg-red-500" />
                </button>
              )}

              {/* 确认发送按钮 */}
              {recordedVideos.length > 0 && !isRecording && (
                <button
                  onClick={confirmVideo}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  发送视频
                </button>
              )}
            </div>
            <p className="text-center text-[10px] text-white/40 mt-2">
              {isRecording
                ? `录制中... 最长${MAX_RECORD_DURATION}秒`
                : recordedVideos.length > 0
                  ? '点击发送或重新录制'
                  : '点击开始录制 · 最长60秒'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// 工具函数
// ============================================================

function dataURLtoBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bytes = atob(parts[1]);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    arr[i] = bytes.charCodeAt(i);
  }
  return new Blob([arr], { type: mime });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('读取失败'));
    reader.readAsDataURL(blob);
  });
}

function generateVideoThumbnail(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.src = dataUrl;
    video.currentTime = 1; // 取第1秒的画面
    video.onloadeddata = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 180;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      } else {
        resolve('');
      }
    };
    video.onerror = () => resolve('');
    video.load();
  });
}
