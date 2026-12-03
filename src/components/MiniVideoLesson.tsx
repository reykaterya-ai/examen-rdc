import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { VideoSlide } from '../types/exetat';

interface MiniVideoLessonProps {
  chapterTitle: string;
  durationLabel: string;
  slides: VideoSlide[];
}

export const MiniVideoLesson: React.FC<MiniVideoLessonProps> = ({
  chapterTitle,
  durationLabel,
  slides,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [elapsedInSlide, setElapsedInSlide] = useState(0);
  const timerRef = useRef<number | null>(null);

  const safeSlides = slides.length > 0 ? slides : [];
  const currentSlide = safeSlides[slideIndex] ?? null;

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const speakNarration = (text: string) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    stopSpeech();
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR';
      utterance.rate = 0.96;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis failures on restricted devices
    }
  };

  useEffect(() => {
    setSlideIndex(0);
    setElapsedInSlide(0);
    setIsPlaying(false);
    stopSpeech();
    return () => stopSpeech();
  }, [chapterTitle]);

  useEffect(() => {
    if (!isPlaying || !currentSlide) return;

    if (elapsedInSlide === 0 && voiceEnabled) {
      speakNarration(`${currentSlide.title}. ${currentSlide.narration}`);
    }

    timerRef.current = window.setInterval(() => {
      setElapsedInSlide((prev) => {
        const target = Math.max(8, Math.min(18, Math.round(currentSlide.durationSec / 3)));
        if (prev + 1 >= target) {
          if (slideIndex + 1 < safeSlides.length) {
            setSlideIndex((idx) => idx + 1);
            return 0;
          } else {
            setIsPlaying(false);
            stopSpeech();
            return target;
          }
        }
        return prev + 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, [isPlaying, slideIndex, voiceEnabled, currentSlide]);

  if (!currentSlide) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
        Vidéo courte disponible après activation de l'abonnement.
      </div>
    );
  }

  const slideDuration = Math.max(8, Math.min(18, Math.round(currentSlide.durationSec / 3)));
  const overallProgress = Math.round(
    ((slideIndex + elapsedInSlide / slideDuration) / safeSlides.length) * 100
  );

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopSpeech();
    } else {
      if (slideIndex === safeSlides.length - 1 && elapsedInSlide >= slideDuration) {
        setSlideIndex(0);
        setElapsedInSlide(0);
      }
      setIsPlaying(true);
    }
  };

  const handleSelectSlide = (idx: number) => {
    setSlideIndex(idx);
    setElapsedInSlide(0);
    if (isPlaying && voiceEnabled && safeSlides[idx]) {
      speakNarration(`${safeSlides[idx].title}. ${safeSlides[idx].narration}`);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    stopSpeech();
    setSlideIndex(0);
    setElapsedInSlide(0);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-slate-50">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs text-slate-300">
        <span className="truncate font-medium">
          Capsule vidéo légère · {durationLabel} (mode éco-data)
        </span>
        <span className="font-mono tabular-nums shrink-0 text-slate-400">
          Séquence {slideIndex + 1}/{safeSlides.length}
        </span>
      </div>

      {/* Blackboard stage */}
      <div className="p-5 sm:p-7 min-h-[260px] flex flex-col justify-between bg-slate-900">
        <div>
          <p className="text-xs font-medium text-amber-400">{chapterTitle}</p>
          <h4 className="mt-1 text-lg sm:text-xl font-bold text-white">{currentSlide.title}</h4>

          {currentSlide.visualFormula && (
            <div className="mt-4 rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 font-mono text-sm sm:text-base text-sky-300">
              {currentSlide.visualFormula}
            </div>
          )}

          <ul className="mt-4 space-y-2 text-sm text-slate-200">
            {currentSlide.bulletPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Subtitles / Narration */}
        <div className="mt-5 rounded-lg border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
          {currentSlide.narration}
        </div>
      </div>

      {/* Progress bar & controls */}
      <div className="border-t border-slate-800 bg-slate-950 px-4 py-3">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-amber-500 transition-all duration-300"
            style={{ width: `${Math.min(100, overallProgress)}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{isPlaying ? 'Pause' : 'Lire la vidéo'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Recommencer"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !voiceEnabled;
                setVoiceEnabled(next);
                if (!next) stopSpeech();
              }}
              aria-label={voiceEnabled ? 'Couper la voix' : 'Activer la voix'}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {voiceEnabled ? <Volume2 className="h-4 w-4 text-sky-400" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
              <span className="hidden sm:inline">{voiceEnabled ? 'Audio actif' : 'Muet'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {safeSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSlide(idx)}
                className={`min-h-[36px] min-w-[36px] rounded-md px-2 text-xs font-mono tabular-nums transition-colors ${
                  idx === slideIndex
                    ? 'bg-amber-500 font-semibold text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
