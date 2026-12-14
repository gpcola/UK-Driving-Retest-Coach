import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Flag, Play, RotateCcw, ShieldAlert } from 'lucide-react';
import { HAZARD_CLIPS } from '../data/hazardClips';
import { HazardAttempt, HazardClip, ThemeMode } from '../types/coach';
import { renderHazardFrame } from '../utils/hazardCanvasRenderer';
import { HazardScoreResult, scoreHazardClip } from '../utils/scoring';

interface HazardSimulatorProps {
  attempts: Record<string, HazardAttempt>;
  theme: ThemeMode;
  onSaveAttempt: (attempt: HazardAttempt) => void;
}

export const HazardSimulator: React.FC<HazardSimulatorProps> = ({
  attempts,
  theme,
  onSaveAttempt,
}) => {
  const [selectedClipId, setSelectedClipId] = useState<string>(HAZARD_CLIPS[0].id);
  const [playbackState, setPlaybackState] = useState<'idle' | 'playing' | 'review'>('idle');
  const [clickTimes, setClickTimes] = useState<number[]>([]);
  const [result, setResult] = useState<HazardScoreResult | null>(null);
  const [replayTimeSec, setReplayTimeSec] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const timerLabelRef = useRef<HTMLSpanElement | null>(null);

  const rafRef = useRef<number | null>(null);
  const startPerfRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);
  const clicksRef = useRef<number[]>([]);
  const lastClickPerfRef = useRef<number | null>(null);
  const lastUiSyncRef = useRef<number>(0);
  const frameTimestampsRef = useRef<number[]>([]);

  const activeClip: HazardClip = useMemo(
    () => HAZARD_CLIPS.find((c) => c.id === selectedClipId) ?? HAZARD_CLIPS[0],
    [selectedClipId]
  );

  const drawFrameAt = useCallback(
    (sec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const clickFlashAgeSec =
        lastClickPerfRef.current !== null
          ? (performance.now() - lastClickPerfRef.current) / 1000
          : null;

      renderHazardFrame(
        ctx,
        canvas.width,
        canvas.height,
        activeClip,
        sec,
        theme === 'dark',
        clickFlashAgeSec
      );
    },
    [activeClip, theme]
  );

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const finishClip = useCallback(
    (finalClicks: number[]) => {
      stopAnimation();
      const scored = scoreHazardClip(
        finalClicks,
        activeClip.windowStartSec,
        activeClip.windowEndSec,
        activeClip.durationSec
      );
      setResult(scored);
      setPlaybackState('review');
      setReplayTimeSec(activeClip.windowStartSec + 0.6);

      const attempt: HazardAttempt = {
        clipId: activeClip.id,
        score: scored.score,
        clickedTimestamps: finalClicks,
        flaggedCheat: scored.flaggedCheat,
        cheatReason: scored.cheatReason,
        bestClickTime: scored.bestClickTime,
        earlyClicks: scored.earlyClicks,
        lateClicks: scored.lateClicks,
        attemptedAt: new Date().toISOString(),
      };
      onSaveAttempt(attempt);
    },
    [activeClip, onSaveAttempt, stopAnimation]
  );

  const startPlayback = useCallback(() => {
    stopAnimation();
    clicksRef.current = [];
    lastClickPerfRef.current = null;
    elapsedRef.current = 0;
    lastUiSyncRef.current = 0;
    frameTimestampsRef.current = [];
    if (canvasRef.current) {
      delete canvasRef.current.dataset.fps;
    }
    setClickTimes([]);
    setResult(null);
    setPlaybackState('playing');
    startPerfRef.current = performance.now();

    const step = (now: number) => {
      const elapsed = (now - startPerfRef.current) / 1000;
      elapsedRef.current = elapsed;

      // Rolling 1-second FPS measurement exposed via data-fps attribute
      const stamps = frameTimestampsRef.current;
      stamps.push(now);
      while (stamps.length > 0 && now - stamps[0] > 1000) {
        stamps.shift();
      }
      if (canvasRef.current && stamps.length >= 2) {
        const spanSec = (stamps[stamps.length - 1] - stamps[0]) / 1000;
        if (spanSec > 0.2) {
          const fps = Math.round((stamps.length - 1) / spanSec);
          canvasRef.current.dataset.fps = String(fps);
        }
      }

      drawFrameAt(Math.min(elapsed, activeClip.durationSec));

      // Update thin progress bar & clock via DOM refs without 60Hz React re-renders
      if (progressBarRef.current) {
        const pct = Math.min(100, (elapsed / activeClip.durationSec) * 100);
        progressBarRef.current.style.width = `${pct.toFixed(1)}%`;
      }
      if (timerLabelRef.current && now - lastUiSyncRef.current > 150) {
        lastUiSyncRef.current = now;
        timerLabelRef.current.textContent = `${Math.min(elapsed, activeClip.durationSec).toFixed(1)}s / ${activeClip.durationSec}s`;
      }

      if (elapsed >= activeClip.durationSec) {
        finishClip([...clicksRef.current]);
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [activeClip.durationSec, drawFrameAt, finishClip, stopAnimation]);

  const recordHazardClick = useCallback(() => {
    if (playbackState !== 'playing') return;
    const t = Number(elapsedRef.current.toFixed(2));
    lastClickPerfRef.current = performance.now();
    const updated = [...clicksRef.current, t];
    clicksRef.current = updated;
    setClickTimes(updated);
  }, [playbackState]);

  // Draw initial idle frame or review frame whenever clip/theme/replayTime changes
  useEffect(() => {
    if (playbackState === 'idle') {
      drawFrameAt(1.5);
      if (progressBarRef.current) progressBarRef.current.style.width = '0%';
      if (timerLabelRef.current) {
        timerLabelRef.current.textContent = `0.0s / ${activeClip.durationSec}s`;
      }
    } else if (playbackState === 'review') {
      drawFrameAt(replayTimeSec);
    }
  }, [activeClip.durationSec, drawFrameAt, playbackState, replayTimeSec]);

  // Cleanup animation frame on unmount
  useEffect(() => stopAnimation, [stopAnimation]);

  // Spacebar support while playing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && playbackState === 'playing') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          recordHazardClick();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playbackState, recordHazardClick]);

  const selectClip = (clipId: string) => {
    stopAnimation();
    setSelectedClipId(clipId);
    setPlaybackState('idle');
    setClickTimes([]);
    setResult(null);
    clicksRef.current = [];
  };

  const completedCount = Object.keys(attempts).length;
  const totalScore = Object.values(attempts).reduce((sum, a) => sum + a.score, 0);
  const maxPossible = HAZARD_CLIPS.length * 5;
  const savedAttempt = attempts[activeClip.id];

  return (
    <div className="space-y-6" data-testid="hazard-simulator">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            DVSA Hazard Perception Trainer · Anti-Cheat &amp; 5-to-1 Scoring Window
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
            Developing Hazard Timing Simulator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Click the road view (or press Space) when a potential hazard begins developing into one requiring you to change speed or direction. Clicking too early scores 0 points.
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm shrink-0">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 block">Clips Completed</span>
            <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
              {completedCount} / {HAZARD_CLIPS.length}
            </span>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 block">Cumulative Score</span>
            <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
              {totalScore} / {maxPossible}
            </span>
          </div>
        </div>
      </div>

      {/* Two-zone layout: Left Canvas Stage (65%) + Right Clip Queue (35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            {/* Stage Header */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {activeClip.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeClip.roadType} · {activeClip.speedMph} mph · {activeClip.durationSec}s clip
                </p>
              </div>
              <span
                ref={timerLabelRef}
                className="font-mono-tabular text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                0.0s / {activeClip.durationSec}s
              </span>
            </div>

            {/* Interactive Canvas Viewport */}
            <div className="relative bg-slate-900 flex justify-center">
              <canvas
                ref={canvasRef}
                width={800}
                height={420}
                onClick={recordHazardClick}
                data-testid="hazard-canvas"
                aria-label="Road hazard perception simulator view. Click when a developing hazard appears."
                className={`w-full max-h-[380px] aspect-[800/420] object-contain block select-none ${
                  playbackState === 'playing' ? 'cursor-crosshair' : 'cursor-default'
                }`}
              />

              {playbackState === 'idle' && (
                <div className="absolute inset-0 bg-slate-950/55 flex flex-col items-center justify-center p-6 text-center">
                  <p className="text-sm text-slate-100 max-w-md mb-4 leading-relaxed">
                    {activeClip.description}
                  </p>
                  <button
                    type="button"
                    onClick={startPlayback}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
                  >
                    <Play className="w-4 h-4" />
                    Start Clip
                  </button>
                  {savedAttempt && (
                    <p className="text-xs text-slate-300 mt-3 font-mono-tabular">
                      Previous best attempt: {savedAttempt.score}/5 points
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Thin Progress Track */}
            <div className="h-1.5 bg-slate-200 dark:bg-slate-800 w-full">
              <div
                ref={progressBarRef}
                className="h-full bg-sky-600 transition-[width] duration-100"
                style={{ width: '0%' }}
              />
            </div>

            {/* Live Click Action Bar */}
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/60">
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <Flag className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>
                  Responses flagged:{' '}
                  <strong className="font-mono-tabular text-slate-900 dark:text-slate-100">
                    {clickTimes.length}
                  </strong>
                </span>
                {clickTimes.length > 0 && (
                  <span className="text-slate-500 dark:text-slate-400 font-mono-tabular">
                    ({clickTimes.map((t) => `${t.toFixed(1)}s`).join(', ')})
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {playbackState === 'playing' && (
                  <>
                    <button
                      type="button"
                      onClick={recordHazardClick}
                      className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      Mark Hazard Now (Space)
                    </button>
                    <button
                      type="button"
                      onClick={() => finishClip([...clicksRef.current])}
                      className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      Finish Clip
                    </button>
                  </>
                )}
                {playbackState === 'review' && (
                  <button
                    type="button"
                    onClick={startPlayback}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Replay Clip
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Post-Clip DVSA Scoring Replay Timeline & Coaching Feedback */}
          {playbackState === 'review' && result && (
            <div
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5"
              data-testid="hazard-review"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {result.flaggedCheat ? (
                    <ShieldAlert className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
                  ) : result.score >= 3 ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
                  )}
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Clip Result · {result.bandLabel}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-mono-tabular">
                      Score: {result.score} / 5 Points
                    </h3>
                  </div>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-400 font-mono-tabular">
                  Window: {activeClip.windowStartSec.toFixed(1)}s – {activeClip.windowEndSec.toFixed(1)}s
                  {result.bestClickTime !== null && (
                    <span className="ml-3 text-emerald-700 dark:text-emerald-400 font-semibold">
                      Best Click: {result.bestClickTime.toFixed(2)}s
                    </span>
                  )}
                </div>
              </div>

              {result.flaggedCheat && result.cheatReason && (
                <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-800 dark:text-red-200">
                  <strong>Anti-Cheat Warning:</strong> {result.cheatReason}
                </div>
              )}

              {/* Replay Timeline Bar showing 5-to-1 bands vs User Clicks */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>Replay Timeline (click bar to inspect scene frame)</span>
                  <span className="font-mono-tabular">Inspecting: {replayTimeSec.toFixed(1)}s</span>
                </div>

                <div
                  className="relative h-12 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden cursor-pointer"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    setReplayTimeSec(Number((pct * activeClip.durationSec).toFixed(1)));
                  }}
                >
                  {/* 5-to-1 Bands */}
                  {[5, 4, 3, 2, 1].map((pts, idx) => {
                    const totalWin = activeClip.windowEndSec - activeClip.windowStartSec;
                    const bandDur = totalWin / 5;
                    const leftPct =
                      ((activeClip.windowStartSec + idx * bandDur) / activeClip.durationSec) * 100;
                    const widthPct = (bandDur / activeClip.durationSec) * 100;
                    const bandColors = [
                      'bg-emerald-600/85 text-white',
                      'bg-emerald-500/75 text-white',
                      'bg-sky-500/75 text-white',
                      'bg-amber-500/75 text-slate-950',
                      'bg-orange-500/75 text-white',
                    ];
                    return (
                      <div
                        key={pts}
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        className={`absolute top-0 bottom-0 flex items-center justify-center text-[11px] font-bold font-mono-tabular border-r border-white/30 ${bandColors[idx]}`}
                      >
                        {pts}
                      </div>
                    );
                  })}

                  {/* Scrubber Position */}
                  <div
                    style={{ left: `${(replayTimeSec / activeClip.durationSec) * 100}%` }}
                    className="absolute top-0 bottom-0 w-0.5 bg-slate-950 dark:bg-white z-10"
                  />

                  {/* User Click Markers */}
                  {clickTimes.map((t, i) => {
                    const leftPct = (t / activeClip.durationSec) * 100;
                    const isEarly = t < activeClip.windowStartSec;
                    const isInside = t >= activeClip.windowStartSec && t <= activeClip.windowEndSec;
                    return (
                      <div
                        key={`${t}-${i}`}
                        style={{ left: `${leftPct}%` }}
                        title={`Click at ${t.toFixed(2)}s`}
                        className="absolute top-0 bottom-0 -translate-x-1/2 flex flex-col items-center justify-between py-0.5 z-20 pointer-events-none"
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full border border-white ${
                            isInside
                              ? 'bg-emerald-400'
                              : isEarly
                                ? 'bg-amber-500'
                                : 'bg-red-500'
                          }`}
                        />
                        <span className="text-[9px] font-mono-tabular font-bold px-1 rounded bg-slate-900/90 text-white">
                          {t.toFixed(1)}s
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 gap-2">
                  <span>0s (Too Early = 0 pts)</span>
                  <span>Green/Blue/Amber = 5→1 Scoring Window</span>
                  <span>{activeClip.durationSec}s</span>
                </div>
              </div>

              {/* Coaching Guidance */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800 text-sm">
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Why This Timing Matters
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300 mt-1 text-xs leading-relaxed">
                    {activeClip.coachingTip}
                  </p>
                  {result.earlyClicks > 0 && result.score === 0 && (
                    <p className="text-amber-700 dark:text-amber-400 mt-2 text-xs font-medium">
                      You clicked {result.earlyClicks} time{result.earlyClicks > 1 ? 's' : ''} before the hazard started developing. Wait for movement or commitment before clicking.
                    </p>
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    1987 Driver Habit Contrast
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300 mt-1 text-xs leading-relaxed">
                    {activeClip.contrast1987}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: 8 UK Road Clips Selector */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
          <div className="px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              UK Road Scenario Bank (8 Clips)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Target 3.5+ average per clip (DVSA pass mark ~44/75)
            </p>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {HAZARD_CLIPS.map((clip, idx) => {
              const prev = attempts[clip.id];
              const isSelected = clip.id === selectedClipId;
              return (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => selectClip(clip.id)}
                  className={`w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-sky-50 dark:bg-sky-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        isSelected
                          ? 'text-sky-700 dark:text-sky-300'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      0{idx + 1}. {clip.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {clip.roadType}
                    </p>
                  </div>
                  <span className="text-xs font-mono-tabular shrink-0 pt-0.5 font-semibold text-slate-700 dark:text-slate-300">
                    {prev ? `${prev.score}/5` : 'New'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
