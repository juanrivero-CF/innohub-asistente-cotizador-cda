"use client";

import { useState, useRef, useCallback } from "react";
import Button from "@/components/ui/Button";

type RecordingState = "idle" | "recording" | "processing" | "done" | "error";

interface AudioRecorderProps {
  onExtracted: (data: unknown) => void;
  onError: (msg: string) => void;
}

export default function AudioRecorder({
  onExtracted,
  onError,
}: AudioRecorderProps) {
  const [state, setState] = useState<RecordingState>("idle");
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setState("recording");
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    } catch {
      onError(
        "No se pudo acceder al micrófono. Verifica los permisos del navegador."
      );
    }
  }, [onError]);

  const stopRecording = useCallback(() => {
    if (!mediaRecorderRef.current) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    mediaRecorderRef.current.onstop = async () => {
      const mimeType = mediaRecorderRef.current?.mimeType || "audio/webm";
      const blob = new Blob(chunksRef.current, { type: mimeType });

      setState("processing");

      try {
        const formData = new FormData();
        formData.append("audio", blob, `recording.${mimeType.split("/")[1]}`);

        const res = await fetch("/api/cotizaciones/procesar-audio", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Error procesando audio");
        }

        const data = await res.json();
        setState("done");
        onExtracted(data);
      } catch (err) {
        setState("error");
        onError(String(err));
      }

      mediaRecorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    };

    mediaRecorderRef.current.stop();
  }, [onExtracted, onError]);

  const reset = () => {
    setState("idle");
    setDuration(0);
    chunksRef.current = [];
  };

  const formatDuration = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      {/* Visualizador de estado */}
      <div
        className={`
          w-24 h-24 rounded-full flex items-center justify-center transition-all
          ${state === "recording" ? "bg-red-100 animate-pulse" : "bg-cf-bg-gray dark:bg-cf-dark-surface"}
          ${state === "processing" ? "bg-blue-50" : ""}
          ${state === "done" ? "bg-green-50" : ""}
        `}
      >
        {state === "idle" && (
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            className="text-cf-text-secondary"
          >
            <path
              d="M12 1a4 4 0 014 4v7a4 4 0 01-8 0V5a4 4 0 014-4z"
              fill="currentColor"
              opacity={0.3}
            />
            <path
              d="M12 1a4 4 0 014 4v7a4 4 0 01-8 0V5a4 4 0 014-4z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {state === "recording" && (
          <div className="flex flex-col items-center gap-1">
            <div className="w-4 h-4 rounded-full bg-red-500" />
            <span className="text-xs font-mono text-red-600 font-bold">
              {formatDuration(duration)}
            </span>
          </div>
        )}
        {state === "processing" && (
          <div className="w-8 h-8 border-2 border-cf-green border-t-transparent rounded-full animate-spin" />
        )}
        {state === "done" && (
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            className="text-green-600"
          >
            <path
              d="M20 6L9 17l-5-5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {state === "error" && (
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            className="text-red-500"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M12 8v5M12 16h.01"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      {/* Mensaje de estado */}
      <div className="text-center">
        {state === "idle" && (
          <p className="text-cf-text-secondary text-sm">
            Presiona <strong>Grabar</strong> y dicta los datos de la cotización
          </p>
        )}
        {state === "recording" && (
          <p className="text-red-600 text-sm font-medium">
            Grabando... habla claramente
          </p>
        )}
        {state === "processing" && (
          <p className="text-cf-text-secondary text-sm">Procesando con IA...</p>
        )}
        {state === "done" && (
          <p className="text-green-600 text-sm font-medium">
            ¡Audio procesado correctamente!
          </p>
        )}
        {state === "error" && (
          <p className="text-red-500 text-sm font-medium">
            Error al procesar el audio
          </p>
        )}
      </div>

      {/* Guía de qué decir */}
      {state === "idle" && (
        <div className="w-full max-w-sm bg-cf-bg-gray dark:bg-cf-dark-surface rounded-lg p-4 text-xs text-cf-text-secondary">
          <p className="font-semibold text-cf-text-primary mb-2">¿Qué decir?</p>
          <p className="italic leading-relaxed">
            &quot;Cotización para Juan González de Empresa ABC, email
            jgonzalez@abc.cl, teléfono 9 1234 5678. Edificio Torre Norte en Av.
            Providencia 1234. Necesita 2 torniquetes trípode, 4 lectores RFID y
            instalación. Observación: incluir capacitación.&quot;
          </p>
        </div>
      )}

      {/* Botones */}
      <div className="flex gap-3">
        {(state === "idle" || state === "error") && (
          <Button onClick={startRecording} variant="primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="6" fill="currentColor" />
            </svg>
            Grabar
          </Button>
        )}
        {state === "recording" && (
          <Button onClick={stopRecording} variant="destructive">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <rect
                x="6"
                y="6"
                width="12"
                height="12"
                fill="currentColor"
                rx="1"
              />
            </svg>
            Detener
          </Button>
        )}
        {(state === "error" || state === "done") && (
          <Button onClick={reset} variant="secondary">
            Volver a grabar
          </Button>
        )}
      </div>
    </div>
  );
}
