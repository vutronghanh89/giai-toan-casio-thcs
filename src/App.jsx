import React, { useState, useEffect, useRef } from "react";
import {
  Play, Pause, SkipBack, SkipForward, Upload, Video,
  Eye, EyeOff, ZoomIn, ZoomOut, Calculator
} from "lucide-react";
import { DEFAULT_LESSON } from "./data/defaultLesson";
import { drawCasioCalculator } from "./utils/casioRenderer";
import { loadLessonFromZip } from "./utils/zipLoader";
import { exportLessonToMp4 } from "./utils/videoExporter";

export default function App() {
  const [lesson, setLesson] = useState(DEFAULT_LESSON);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeKey, setActiveKey] = useState(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [fontSize, setFontSize] = useState(18);

  const [showProblem, setShowProblem] = useState(true);
  const [showSolution, setShowSolution] = useState(true);
  const [showCalc, setShowCalc] = useState(true);

  const [exportStatus, setExportStatus] = useState(null);

  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const currentStep = lesson.steps[stepIdx] || lesson.steps[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !showCalc) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    drawCasioCalculator(ctx, 0, 0, rect.width, rect.height, {
      lcdHeader: currentStep.lcdHeader,
      lcdLines: currentStep.lcdLines,
      activeKey
    });
  }, [currentStep, activeKey, showCalc]);

  useEffect(() => {
    if (!isPlaying) {
      if (audioRef.current) audioRef.current.pause();
      setActiveKey(null);
      return;
    }

    const keys = currentStep.keys || [];
    let keyTimers = [];

    const scheduleKeys = (totalDurationMs) => {
      const activeWindow = totalDurationMs * 0.75;
      const slotMs = activeWindow / Math.max(1, keys.length);
      keys.forEach((k, idx) => {
        const pressDelay = idx * slotMs;
        const releaseDelay = pressDelay + slotMs * 0.85;
        keyTimers.push(setTimeout(() => setActiveKey(k), pressDelay));
        keyTimers.push(setTimeout(() => setActiveKey(null), releaseDelay));
      });
    };

    const goNextStep = () => {
      if (stepIdx < lesson.steps.length - 1) {
        setStepIdx((prev) => prev + 1);
      } else {
        setIsPlaying(false);
        setActiveKey(null);
      }
    };

    if (currentStep.audioUrl) {
      const audio = new Audio(currentStep.audioUrl);
      audio.playbackRate = playbackRate;
      audioRef.current = audio;

      audio.onloadedmetadata = () => {
        scheduleKeys((audio.duration * 1000) / playbackRate);
      };
      audio.onended = goNextStep;
      audio.play();
    } else {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(currentStep.narration);
      utter.lang = "vi-VN";
      utter.rate = playbackRate;
      const estimatedMs = Math.max(2500, (keys.length * 700) / playbackRate);
      scheduleKeys(estimatedMs);
      utter.onend = goNextStep;
      window.speechSynthesis.speak(utter);
    }

    return () => {
      keyTimers.forEach(clearTimeout);
      if (audioRef.current) audioRef.current.pause();
      window.speechSynthesis.cancel();
    };
  }, [isPlaying, stepIdx, lesson, playbackRate]);

  const handleZipUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsPlaying(false);
      const loaded = await loadLessonFromZip(file);
      setLesson(loaded);
      setStepIdx(0);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExportVideo = async () => {
    setIsPlaying(false);
    setExportStatus({ percent: 0, text: "Đang khởi tạo..." });
    await exportLessonToMp4(lesson, (percent, text) => {
      setExportStatus({ percent, text });
    });
    setTimeout(() => setExportStatus(null), 1500);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 overflow-hidden">
      <header className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <Calculator className="w-6 h-6 text-amber-400" />
          <h1 className="font-bold text-base md:text-lg truncate">
            {lesson.title}
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setFontSize((s) => Math.max(14, s - 2))}
            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700"
            title="Giảm cỡ chữ"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setFontSize((s) => Math.min(28, s + 2))}
            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700"
            title="Tăng cỡ chữ"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowProblem(!showProblem)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium ${
              showProblem ? "bg-sky-600/30 text-sky-300" : "bg-slate-800 text-slate-400"
            }`}
          >
            {showProblem ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Đề bài
          </button>

          <button
            onClick={() => setShowSolution(!showSolution)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium ${
              showSolution ? "bg-amber-600/30 text-amber-300" : "bg-slate-800 text-slate-400"
            }`}
          >
            {showSolution ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Thao tác
          </button>

          <button
            onClick={() => setShowCalc(!showCalc)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium ${
              showCalc ? "bg-emerald-600/30 text-emerald-300" : "bg-slate-800 text-slate-400"
            }`}
          >
            {showCalc ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Casio
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row gap-3 p-3 overflow-hidden">
        {(showProblem || showSolution) && (
          <div className="flex-1 flex flex-col gap-3 overflow-hidden">
            {showProblem && (
              <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-1.5">
                  Đề bài
                </div>
                <p style={{ fontSize }} className="leading-relaxed text-slate-100">
                  {lesson.problem}
                </p>
              </section>
            )}

            {showSolution && (
              <section className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-y-auto space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
                  Các bước bấm máy Casio ({lesson.calculatorModel})
                </div>
                {lesson.steps.map((st, idx) => (
                  <div
                    key={st.id}
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(idx);
                    }}
                    style={{ fontSize }}
                    className={`p-3 rounded-lg cursor-pointer transition border ${
                      idx === stepIdx
                        ? "bg-amber-500/15 border-amber-500/60 text-amber-100 font-semibold"
                        : "bg-slate-800/50 border-transparent text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <div>{st.solutionText}</div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {st.keys.map((k, kIdx) => (
                        <span
                          key={kIdx}
                          className={`px-2 py-0.5 text-xs font-mono rounded border ${
                            idx === stepIdx && activeKey === k
                              ? "bg-amber-400 text-slate-950 border-amber-200 font-bold scale-110"
                              : "bg-slate-950 text-slate-200 border-slate-700"
                          }`}
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            )}
          </div>
        )}

        {showCalc && (
          <div className="w-full md:w-[420px] lg:w-[460px] bg-slate-900 border border-slate-800 rounded-xl p-2 flex items-center justify-center">
            <canvas ref={canvasRef} className="w-full h-full block" />
          </div>
        )}
      </main>

      <footer className="bg-slate-900 border-t border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
            disabled={stepIdx === 0}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? "Tạm dừng" : "Giảng bài"}
          </button>

          <button
            onClick={() => setStepIdx((s) => Math.min(lesson.steps.length - 1, s + 1))}
            disabled={stepIdx === lesson.steps.length - 1}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <span className="text-xs text-slate-400 ml-2">
            Bước {stepIdx + 1} / {lesson.steps.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={playbackRate}
            onChange={(e) => setPlaybackRate(Number(e.target.value))}
            className="bg-slate-800 text-xs rounded-lg px-2.5 py-2 border border-slate-700"
          >
            <option value={0.75}>0.75x</option>
            <option value={1}>1.0x</option>
            <option value={1.25}>1.25x</option>
            <option value={1.5}>1.5x</option>
          </select>

          <label className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer">
            <Upload className="w-4 h-4" />
            Nạp gói .zip
            <input type="file" accept=".zip" onChange={handleZipUpload} className="hidden" />
          </label>

          <button
            onClick={handleExportVideo}
            disabled={!!exportStatus}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50"
          >
            <Video className="w-4 h-4" />
            {exportStatus ? `${exportStatus.percent}%` : "Xuất Video MP4"}
          </button>
        </div>
      </footer>
    </div>
  );
}
