import { drawCasioCalculator } from "./casioRenderer";

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let currentY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[n] + " ";
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currentY);
  return currentY + lineHeight;
}

export function drawVideoFrame(ctx, width, height, lesson, stepIndex, activeKey) {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, width, height);

  const leftPaneW = width * 0.58;
  const rightPaneX = leftPaneW;
  const rightPaneW = width - leftPaneW;

  // Khung trên bên trái: ĐỀ BÀI
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(20, 20, leftPaneW - 30, 175);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, leftPaneW - 30, 175);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("ĐỀ BÀI", 38, 52);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "21px sans-serif";
  wrapText(ctx, lesson.problem, 38, 86, leftPaneW - 68, 30);

  // Khung dưới bên trái: CÁC BƯỚC BẤM MÁY & LỜI GIẢI
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(20, 212, leftPaneW - 30, height - 232);
  ctx.strokeRect(20, 212, leftPaneW - 30, height - 232);

  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("HƯỚNG DẪN THAO TÁC CASIO", 38, 245);

  let stepY = 285;
  lesson.steps.forEach((step, idx) => {
    const isCurrent = idx === stepIndex;
    const isPast = idx < stepIndex;
    if (!isCurrent && !isPast) return;

    if (isCurrent) {
      ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
      ctx.fillRect(30, stepY - 24, leftPaneW - 50, 74);
    }

    ctx.fillStyle = isCurrent ? "#fef08a" : "#cbd5e1";
    ctx.font = isCurrent ? "bold 20px sans-serif" : "19px sans-serif";
    stepY = wrapText(ctx, step.solutionText, 40, stepY, leftPaneW - 72, 27) + 12;
  });

  // Nửa bên phải: MÁY TÍNH CASIO FX-580VN X
  const currentStep = lesson.steps[stepIndex] || lesson.steps[0];
  drawCasioCalculator(ctx, rightPaneX, 15, rightPaneW - 15, height - 30, {
    lcdHeader: currentStep.lcdHeader,
    lcdLines: currentStep.lcdLines,
    activeKey
  });
}
