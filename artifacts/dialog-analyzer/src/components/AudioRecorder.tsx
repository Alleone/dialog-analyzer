import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Square, Trash2, RotateCcw, Play, Pause } from "lucide-react";

const MAX_RECORDING_SECONDS = 90;

type RecorderState = "idle" | "requesting" | "recording" | "stopped" | "unsupported";

interface AudioRecorderProps {
  onRecordingReady: (file: File | null) => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function AudioRecorder({ onRecordingReady }: AudioRecorderProps) {
  const [state, setState] = useState<RecorderState>(() => {
    if (typeof window === "undefined") return "unsupported";
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      return "unsupported";
    }
    return "idle";
  });

  const [elapsed, setElapsed] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const finaliseRecording = useCallback(() => {
    stopTimer();
    const blob = new Blob(chunksRef.current, { type: "audio/webm" });
    const url = URL.createObjectURL(blob);
    setAudioUrl(url);
    const file = new File([blob], `recording-${Date.now()}.webm`, { type: "audio/webm" });
    onRecordingReady(file);
    setState("stopped");
    stopStream();
  }, [stopTimer, stopStream, onRecordingReady]);

  const handleStart = useCallback(async () => {
    setPermissionDenied(false);
    setState("requesting");
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        finaliseRecording();
      };

      recorder.start(250);
      setState("recording");
      setElapsed(0);

      timerRef.current = setInterval(() => {
        setElapsed((prev) => {
          const next = prev + 1;
          if (next >= MAX_RECORDING_SECONDS) {
            recorder.stop();
          }
          return next;
        });
      }, 1000);
    } catch (err: unknown) {
      stopStream();
      const error = err as { name?: string };
      if (error?.name === "NotAllowedError" || error?.name === "PermissionDeniedError") {
        setPermissionDenied(true);
      }
      setState("idle");
    }
  }, [finaliseRecording, stopStream]);

  const handleStop = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const handleDiscard = useCallback(() => {
    stopTimer();
    stopStream();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    chunksRef.current = [];
    setElapsed(0);
    setIsPlaying(false);
    setPermissionDenied(false);
    onRecordingReady(null);
    setState("idle");
  }, [stopTimer, stopStream, audioUrl, onRecordingReady]);

  const togglePlayback = useCallback(() => {
    if (!audioRef.current || !audioUrl) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  }, [audioUrl, isPlaying]);

  useEffect(() => {
    return () => {
      stopTimer();
      stopStream();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [stopTimer, stopStream, audioUrl]);

  if (state === "unsupported") {
    return (
      <div className="text-sm text-gray-500 bg-gray-50 border border-gray-200 rounded-lg p-4">
        Запись через микрофон недоступна в этом браузере. Используйте загрузку файла выше.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {state === "idle" && (
        <div className="flex flex-col items-center gap-3">
          {permissionDenied && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2 w-full text-center">
              Доступ к микрофону запрещён. Разрешите доступ в настройках браузера и попробуйте снова.
            </p>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={handleStart}
            className="flex items-center gap-2 h-11 px-6 border-gray-300 hover:border-primary hover:text-primary"
            data-testid="button-start-recording"
          >
            <Mic className="h-4 w-4" />
            Начать запись
          </Button>
          <p className="text-xs text-gray-400">Макс. {MAX_RECORDING_SECONDS} секунд</p>
        </div>
      )}

      {state === "requesting" && (
        <div className="flex items-center justify-center gap-2 py-3 text-sm text-gray-500">
          <span className="animate-pulse">Запрос доступа к микрофону...</span>
        </div>
      )}

      {state === "recording" && (
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
            </span>
            <span className="text-sm font-mono font-medium text-gray-800">
              {formatTime(elapsed)} / {formatTime(MAX_RECORDING_SECONDS)}
            </span>
            <span className="text-xs text-gray-400">Идёт запись...</span>
          </div>

          <div className="w-full bg-gray-100 rounded-full h-1.5">
            <div
              className="bg-red-500 h-1.5 rounded-full transition-all duration-1000"
              style={{ width: `${(elapsed / MAX_RECORDING_SECONDS) * 100}%` }}
            />
          </div>

          <Button
            type="button"
            variant="destructive"
            onClick={handleStop}
            className="flex items-center gap-2 h-11 px-6"
            data-testid="button-stop-recording"
          >
            <Square className="h-4 w-4 fill-current" />
            Остановить запись
          </Button>
        </div>
      )}

      {state === "stopped" && audioUrl && (
        <div className="space-y-3">
          <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
            <span className="text-sm text-green-800 font-medium flex-1">
              Запись готова — {formatTime(elapsed)}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={togglePlayback}
              className="h-8 w-8 text-green-700 hover:text-green-900"
              data-testid="button-toggle-playback"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
          </div>

          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={() => setIsPlaying(false)}
            className="hidden"
          />

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDiscard}
              className="flex items-center gap-1.5 text-gray-600 border-gray-300"
              data-testid="button-discard-recording"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Записать заново
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleDiscard}
              className="flex items-center gap-1.5 text-red-500 hover:text-red-700 hover:bg-red-50"
              data-testid="button-delete-recording"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Удалить
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
