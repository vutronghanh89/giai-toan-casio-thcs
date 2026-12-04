import React, { useState, useEffect, useRef } from "react";
import {
  Play, Pause, SkipBack, SkipForward, Upload, Video,
  Eye, EyeOff, ZoomIn, ZoomOut, Calculator, Volume2, VolumeX,
  Hand, BookOpen, RotateCcw
} from "lucide-react";
import { DEFAULT_LESSON } from "./data/defaultLesson";
import { drawCasioCalculator } from "./utils/casioRenderer";
import { getLcdStateForStep } from "./utils/sceneRenderer";
import {
  createInitialEngineState,
  stepCasioEngine,
  getEngineLcdDisplay
} from "./utils/casioEngine";
import { loadLessonFromZip } from "./utils/zipLoader";
import { exportLessonToMp4 } from "./utils/videoExporter";

export default function App() {
  const [appMode, setAppMode] = useState("live");

  const [engineState, setEngineState] = useState(() => createInitialEngineState());
  const [keyHistory, setKeyHistory] = useState([]);
  const [hoverKey, setHoverKey] = useState(null);

  const [lesson, setLesson] = useState(DEFAULT_LESSON);
  const [stepIdx, setStepIdx] = useState(0);
  const [keyIdx, setKeyIdx] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeKey, setActiveKey] = useState(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [fontSize, setFontSize] = useState(18);
  const [viVoice, setViVoice] = useState(null);

  const [showProblem, setShowProblem] = useState(true);
  const [showSolution, setShowSolution] = useState(true);
  const [showCalc, setShowCalc] = useState(true);
  const [exportStatus, setExportStatus] = useState(null);

  const canvasRef = useRef(null);
  const hitZonesRef = useRef([]);
  const audioRef = useRef(null);
  const currentStep = lesson.steps[stepIdx] || lesson.steps[0];

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const pickVietnameseVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const found =
        voices.find((v) => v.lang.toLowerCase().includes("vi") && v.name.includes("HoaiMy")) ||
        voices.find((v) => v.lang.toLowerCase().includes("vi") && v.name.includes("Google")) ||
        voices.find((v) => v.lang.toLowerCase().startsWith("vi"));
      setViVoice(found || null);
    };
    pickVietnameseVoice();
    window.speechSynthesis.onvoiceschanged = pickVietnameseVoice;
  }, []);

  const pressVirtualKey = (keyLabel) => {
    setIsPlaying(false);
    setAppMode("live");
    setActiveKey(keyLabel);
    setEngineState((prev) => stepCasioEngine(prev, keyLabel));
    setKeyHistory((prev) => [...prev.slice(-23), keyLabel]);
    setTimeout(() => {
      setActiveKey((cur) => (cur === keyLabel ? null : cur));
    }, 180);
  };

  const runQuickMacro = (keysList) => {
    setIsPlaying(false);
    setAppMode("live");
    let st = createInitialEngineState();
    keysList.forEach((k) => {
      st = stepCasioEngine(st, k);
    });
    setEngineState(st);
    setKeyHistory(keysList);
  };

  useEffect(() => {
    if (appMode !== "live") return;
    const handleKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
      const map = {
        Enter: "=",
        Backspace: "DEL",
        Escape: "AC",
        "*": "×",
        "/": "÷",
        ArrowUp: "UP",
        ArrowDown: "DOWN",
        ArrowLeft: "LEFT",
        ArrowRight: "RIGHT"
      };
      const mapped = map[e.key] || (/^[0-9.+\-()x]$/.test(e.key) ? e.key : null);
      if (mapped) {
        e.preventDefault();
        pressVirtualKey(mapped);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [appMode]);

  const selectStepManually = (newIdx) => {
    setAppMode("lesson");
    setIsPlaying(false);
    setActiveKey(null);
    setStepIdx(newIdx);
    const targetStep = lesson.steps[newIdx];
    setKeyIdx(targetStep?.keys?.length ? targetStep.keys.length - 1 : -1);
  };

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

    const lcdState =
      appMode === "live"
        ? getEngineLcdDisplay(engineState)
        : getLcdStateForStep(lesson, stepIdx, keyIdx);

    hitZonesRef.current = drawCasioCalculator(ctx, 0, 0, rect.width, rect.height, {
      lcdHeader: lcdState.lcdHeader,
      lcdLines: lcdState.lcdLines,
      activeKey,
      hoverKey
    });
  }, [appMode, engineState, lesson, stepIdx, keyIdx, activeKey, hoverKey, showCalc]);

  const findKeyAtPointer = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    return (
      hitZonesRef.current.find(
        (z) => px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h
      ) || null
    );
  };

  const handleCanvasClick = (e) => {
    const hit = findKeyAtPointer(e);
    if (hit) {
      pressVirtualKey(hit.label);
    }
  };

  const handleCanvasMove = (e) => {
    const hit = findKeyAtPointer(e);
    const nextHover = hit ? hit.label : null;
    if (nextHover !== hoverKey) {
      setHoverKey(nextHover);
    }
    if (canvasRef.current) {
      canvasRef.current.style.cursor = hit ? "pointer" : "default";
    }
  };

  useEffect(() => {
    if (!isPlaying || appMode !== "lesson") {
      if (audioRef.current) audioRef.current.pause();
      return;
    }

    const keys = currentStep.keys || [];
    let keyTimers = [];

    setKeyIdx(-1);
    setActiveKey(null);

    const scheduleKeys = (totalDurationMs) => {
      const activeWindow = totalDurationMs * 0.78;
      const slotMs = activeWindow / Math.max(1, keys.length);
      keys.forEach((k, idx) => {
        const pressDelay = idx * slotMs + 120;
        const releaseDelay = pressDelay + slotMs * 0.8;
        keyTimers.push(
          setTimeout(() => {
            setKeyIdx(idx);
            setActiveKey(k);
          }, pressDelay)
        );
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
    } else if (viVoice) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(currentStep.narration);
      utter.voice = viVoice;
      utter.lang = "vi-VN";
      utter.rate = playbackRate;
      const estimatedMs = Math.max(2800, (keys.length * 850) / playbackRate);
      scheduleKeys(estimatedMs);
      utter.onend = goNextStep;
      window.speechSynthesis.speak(utter);
    } else {
      const estimatedMs = Math.max(2600, (keys.length * 850) / playbackRate);
      scheduleKeys(estimatedMs);
      keyTimers.push(setTimeout(goNextStep, estimatedMs + 400));
    }

    return () => {
      keyTimers.forEach(clearTimeout);
      if (audioRef.current) audioRef.current.pause();
      window.speechSynthesis.cancel();
    };
  }, [isPlaying, appMode, stepIdx, lesson, playbackRate, viVoice]);

  const handleStartPlay = () => {
    setAppMode("lesson");
    if (!isPlaying && stepIdx === lesson.steps.length - 1 && keyIdx >= (currentStep.keys?.length || 1) - 1) {
      setStepIdx(0);
      setKeyIdx(-1);
    }
    setIsPlaying(!isPlaying);
  };

  const handleZipUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsPlaying(false);
      const loaded = await loadLessonFromZip(file);
      setLesson(loaded);
      setStepIdx(0);
      setKeyIdx(-1);
      setAppMode("lesson");
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExportVideo = async () => {
    setIsPlaying(false);
    setAppMode("lesson");
    setExportStatus({ percent: 0, text: "Đang khởi tạo..." });
    await exportLessonToMp4(lesson, (percent, text) => {
      setExportStatus({ percent, text });
    });
    setTimeout(() => setExportStatus(null), 1500);
  };

  const hasPackageAudio = lesson.steps.some((s) => !!s.audioUrl);

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 overflow-hidden">
      <header className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Calculator className="w-6 h-6 text-amber-400 shrink-0" />
          <h1 className="font-bold text-base md:text-lg truncate">
            {appMode === "live" ? "Giả lập tương tác Casio fx-580VN X" : lesson.title}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-800 mr-1">
            <button
              onClick={() => {
                setIsPlaying(false);
                setAppMode("live");
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                appMode === "live"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Hand className="w-3.5 h-3.5" />
              Bấm như thật
            </button>
            <button
              onClick={() => setAppMode("lesson")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                appMode === "lesson"
                  ? "bg-sky-500 text-slate-950"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Bài giảng
            </button>
          </div>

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
            className={`hidden md:flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium ${
              showProblem ? "bg-sky-600/30 text-sky-300" : "bg-slate-800 text-slate-400"
            }`}
          >
            {showProblem ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Đề bài
          </button>

          <button
            onClick={() => setShowSolution(!showSolution)}
            className={`hidden md:flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium ${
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
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                    {appMode === "live" ? "Bảng điều khiển Bấm máy trực tiếp" : "Đề bài"}
                  </span>
                  {appMode === "live" && (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => runQuickMacro(["MENU", "1"])}
                        className="px-2 py-0.5 text-xs rounded bg-slate-800 hover:bg-slate-700 text-sky-300"
                      >
                        1: Tính thường
                      </button>
                      <button
                        onClick={() => runQuickMacro(["MENU", "9", "1", "2"])}
                        className="px-2 py-0.5 text-xs rounded bg-slate-800 hover:bg-slate-700 text-amber-300"
                      >
                        9→1→2: Hệ PT 2 ẩn
                      </button>
                      <button
                        onClick={() => runQuickMacro(["MENU", "9", "2", "2"])}
                        className="px-2 py-0.5 text-xs rounded bg-slate-800 hover:bg-slate-700 text-emerald-300"
                      >
                        9→2→2: PT Bậc 2
                      </button>
                      <button
                        onClick={() => runQuickMacro(["MENU", "8"])}
                        className="px-2 py-0.5 text-xs rounded bg-slate-800 hover:bg-slate-700 text-purple-300"
                      >
                        8: Bảng Table
                      </button>
                    </div>
                  )}
                </div>

                {appMode === "live" ? (
                  <div className="space-y-2">
                    <p className="text-sm text-slate-300">
                      Bấm chuột trực tiếp vào bất kỳ phím nào trên hình máy tính <strong>Casio fx-580VN X</strong> bên phải (hoặc gõ bàn phím số) để tính toán, giải hệ phương trình, phương trình bậc hai và lập bảng giá trị như máy thật.
                    </p>
                    <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
                      <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                        <span className="text-slate-400 shrink-0">Phím vừa bấm:</span>
                        {keyHistory.length === 0 ? (
                          <span className="text-slate-500 italic">Chưa bấm phím nào</span>
                        ) : (
                          keyHistory.map((k, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 font-mono bg-slate-800 text-amber-300 rounded border border-slate-700 shrink-0"
                            >
                              {k}
                            </span>
                          ))
                        )}
                      </div>
                      <button
                        onClick={() => {
                          setEngineState(createInitialEngineState());
                          setKeyHistory([]);
                        }}
                        className="flex items-center gap-1 text-xs text-slate-400 hover:text-white shrink-0 ml-2"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
                      </button>
                    </div>
                  </div>
                ) : (
                  <p style={{ fontSize }} className="leading-relaxed text-slate-100">
                    {lesson.problem}
                  </p>
                )}
              </section>
            )}

            {showSolution && (
              <section className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-y-auto space-y-2.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Kịch bản các bước bấm máy ({lesson.calculatorModel})
                  </span>
                  <span className="text-xs text-slate-400">
                    Bấm vào từng phím bên dưới để xem màn hình LCD tương ứng
                  </span>
                </div>

                {lesson.steps.map((st, idx) => (
                  <div
                    key={st.id}
                    onClick={() => selectStepManually(idx)}
                    style={{ fontSize }}
                    className={`p-3 rounded-lg cursor-pointer transition border ${
                      appMode === "lesson" && idx === stepIdx
                        ? "bg-amber-500/15 border-amber-500/60 text-amber-100 font-semibold"
                        : "bg-slate-800/50 border-transparent text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <div>{st.solutionText}</div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {st.keys.map((k, kIdx) => {
                        const isThisKeyActive =
                          appMode === "lesson" && idx === stepIdx && keyIdx === kIdx;
                        const isThisKeyPassed =
                          appMode === "lesson" && idx === stepIdx && keyIdx > kIdx;
                        return (
                          <button
                            type="button"
                            key={kIdx}
                            onClick={(e) => {
                              e.stopPropagation();
                              setAppMode("lesson");
                              setIsPlaying(false);
                              setStepIdx(idx);
                              setKeyIdx(kIdx);
                              setActiveKey(k);
                            }}
                            className={`px-2.5 py-0.5 text-xs font-mono rounded border transition ${
                              isThisKeyActive
                                ? "bg-amber-400 text-slate-950 border-amber-200 font-bold scale-110 shadow"
                                : isThisKeyPassed
                                ? "bg-slate-700 text-amber-200 border-amber-500/40"
                                : "bg-slate-950 text-slate-200 border-slate-700 hover:border-slate-500"
                            }`}
                          >
                            {k}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </section>
            )}
          </div>
        )}

        {showCalc && (
          <div className="w-full md:w-[430px] lg:w-[470px] bg-slate-900 border border-slate-800 rounded-xl p-2 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              onMouseMove={handleCanvasMove}
              onMouseLeave={() => setHoverKey(null)}
              className="w-full h-full block select-none"
            />
          </div>
        )}
      </main>

      <footer className="bg-slate-900 border-t border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => selectStepManually(Math.max(0, stepIdx - 1))}
            disabled={stepIdx === 0}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            onClick={handleStartPlay}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? "Tạm dừng" : "Giảng bài"}
          </button>

          <button
            onClick={() => selectStepManually(Math.min(lesson.steps.length - 1, stepIdx + 1))}
            disabled={stepIdx === lesson.steps.length - 1}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <span className="text-xs text-slate-400 ml-2">
            Bước {stepIdx + 1} / {lesson.steps.length}
          </span>

          {hasPackageAudio ? (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2 py-1 rounded">
              <Volume2 className="w-3.5 h-3.5" /> Giọng đọc Hoài My (.zip)
            </span>
          ) : viVoice ? (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs text-sky-300 bg-sky-950/60 border border-sky-800/60 px-2 py-1 rounded">
              <Volume2 className="w-3.5 h-3.5" /> Giọng trình duyệt: {viVoice.name}
            </span>
          ) : (
            <span className="hidden lg:inline-flex items-center gap-1 text-xs text-amber-300 bg-amber-950/50 border border-amber-800/50 px-2 py-1 rounded">
              <VolumeX className="w-3.5 h-3.5" /> Nạp gói .zip để nghe giọng đọc Hoài My
            </span>
          )}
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
