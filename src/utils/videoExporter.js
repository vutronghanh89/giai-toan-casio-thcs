import { drawVideoFrame } from "./sceneRenderer";

export async function exportLessonToMp4(lesson, onProgress) {
  const width = 1280;
  const height = 720;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const dest = audioCtx.createMediaStreamDestination();

  const videoStream = canvas.captureStream(30);
  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...dest.stream.getAudioTracks()
  ]);

  const mimeType = MediaRecorder.isTypeSupported("video/mp4;codecs=avc1,mp4a.40.2")
    ? "video/mp4;codecs=avc1,mp4a.40.2"
    : "video/webm";

  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 2_500_000
  });

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  recorder.start();

  for (let i = 0; i < lesson.steps.length; i++) {
    const step = lesson.steps[i];
    onProgress(
      Math.round((i / lesson.steps.length) * 100),
      `Đang xuất bước ${i + 1}/${lesson.steps.length}...`
    );

    await playStepForRecording(ctx, width, height, lesson, i, step, audioCtx, dest);
  }

  recorder.stop();
  await new Promise((resolve) => (recorder.onstop = resolve));
  await audioCtx.close();

  onProgress(100, "Hoàn tất!");
  const ext = mimeType.includes("mp4") ? "mp4" : "webm";
  const blob = new Blob(chunks, { type: mimeType });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `bai-giang-casio.${ext}`;
  a.click();
}

function playStepForRecording(ctx, width, height, lesson, stepIndex, step, audioCtx, dest) {
  return new Promise((resolve) => {
    const keys = step.keys || [];
    let animId = null;

    const renderLoop = (elapsedSec, totalSec) => {
      const keyWindow = totalSec * 0.78;
      let activeKey = null;
      let keyIdx = -1;

      if (keys.length > 0) {
        if (elapsedSec < keyWindow) {
          const rawSlot = (elapsedSec / keyWindow) * keys.length;
          keyIdx = Math.min(keys.length - 1, Math.floor(rawSlot));
          const slotFraction = rawSlot - Math.floor(rawSlot);
          if (slotFraction < 0.82) {
            activeKey = keys[keyIdx];
          }
        } else {
          keyIdx = keys.length - 1;
        }
      }
      drawVideoFrame(ctx, width, height, lesson, stepIndex, keyIdx, activeKey);
    };

    if (step.audioUrl) {
      const audio = new Audio(step.audioUrl);
      const source = audioCtx.createMediaElementSource(audio);
      source.connect(dest);

      audio.onloadedmetadata = () => {
        const duration = audio.duration || 3;
        const tick = () => {
          renderLoop(audio.currentTime, duration);
          if (!audio.paused && !audio.ended) {
            animId = requestAnimationFrame(tick);
          }
        };
        audio.play();
        tick();
      };

      audio.onended = () => {
        cancelAnimationFrame(animId);
        drawVideoFrame(ctx, width, height, lesson, stepIndex, keys.length - 1, null);
        setTimeout(resolve, 350);
      };
    } else {
      const duration = Math.max(2.8, keys.length * 0.85);
      const start = performance.now();
      const tick = (now) => {
        const elapsed = (now - start) / 1000;
        renderLoop(elapsed, duration);
        if (elapsed < duration) {
          animId = requestAnimationFrame(tick);
        } else {
          drawVideoFrame(ctx, width, height, lesson, stepIndex, keys.length - 1, null);
          resolve();
        }
      };
      animId = requestAnimationFrame(tick);
    }
  });
}
