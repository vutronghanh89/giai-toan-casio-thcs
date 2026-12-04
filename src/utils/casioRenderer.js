const CONTROL_ROWS = [
  ["SHIFT", "ALPHA", "UP", "MENU", "ON"],
  ["OPTN", "CALC", "LEFT", "DOWN", "RIGHT"]
];

const SCIENTIFIC_ROWS = [
  ["x⁻¹", "√□", "x²", "x^□", "log", "ln"],
  ["(-)", "°′″", "hyp", "sin", "cos", "tan"],
  ["STO", "ENG", "(", ")", "S⇔D", "M+"]
];

const MAIN_KEYPAD_ROWS = [
  ["7", "8", "9", "DEL", "AC"],
  ["4", "5", "6", "×", "÷"],
  ["1", "2", "3", "+", "-"],
  ["0", ".", "×10ˣ", "Ans", "="]
];

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawCasioCalculator(ctx, boxX, boxY, boxW, boxH, state) {
  const { lcdHeader = "", lcdLines = [], activeKey = null } = state;

  const calcRatio = 0.49;
  let w = boxW * 0.92;
  let h = w / calcRatio;
  if (h > boxH * 0.95) {
    h = boxH * 0.95;
    w = h * calcRatio;
  }
  const x = boxX + (boxW - w) / 2;
  const y = boxY + (boxH - h) / 2;

  ctx.save();

  // 1. Vỏ máy tính
  drawRoundedRect(ctx, x, y, w, h, w * 0.07);
  ctx.fillStyle = "#1e293b";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#475569";
  ctx.stroke();

  // 2. Nhãn hiệu CASIO & fx-580VN X
  const padX = w * 0.08;
  ctx.fillStyle = "#f8fafc";
  ctx.font = `bold ${Math.round(w * 0.055)}px sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText("CASIO", x + padX, y + h * 0.055);

  ctx.fillStyle = "#38bdf8";
  ctx.font = `italic bold ${Math.round(w * 0.042)}px sans-serif`;
  ctx.textAlign = "right";
  ctx.fillText("fx-580VN X", x + w - padX, y + h * 0.055);

  // Pin năng lượng mặt trời
  const solarW = w * 0.26;
  const solarH = h * 0.032;
  drawRoundedRect(ctx, x + w * 0.37, y + h * 0.028, solarW, solarH, 4);
  ctx.fillStyle = "#3f2e26";
  ctx.fill();

  // 3. Màn hình LCD tự nhiên
  const lcdX = x + padX;
  const lcdY = y + h * 0.078;
  const lcdW = w - padX * 2;
  const lcdH = h * 0.19;

  drawRoundedRect(ctx, lcdX, lcdY, lcdW, lcdH, 8);
  ctx.fillStyle = "#c9d6c3";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#0f172a";
  ctx.stroke();

  ctx.fillStyle = "#1e293b";
  ctx.font = `bold ${Math.round(w * 0.034)}px monospace`;
  ctx.textAlign = "left";
  ctx.fillText(`[D] [Math]  ${lcdHeader}`, lcdX + 10, lcdY + lcdH * 0.22);

  ctx.fillStyle = "#0f172a";
  ctx.font = `bold ${Math.round(w * 0.056)}px monospace`;
  lcdLines.forEach((line, idx) => {
    const lineY = lcdY + lcdH * (0.52 + idx * 0.34);
    ctx.fillText(line, lcdX + 12, lineY);
  });

  let activeKeyCenter = null;

  const renderKey = (label, kx, ky, kw, kh, bgColor, textColor, fontSizeScale = 0.38) => {
    const isPressed =
      activeKey && label.toUpperCase() === activeKey.toUpperCase();

    drawRoundedRect(ctx, kx, ky + (isPressed ? 2 : 0), kw, kh, 6);
    ctx.fillStyle = isPressed ? "#f59e0b" : bgColor;
    ctx.fill();

    ctx.lineWidth = isPressed ? 2.5 : 1;
    ctx.strokeStyle = isPressed ? "#fef08a" : "#0f172a";
    ctx.stroke();

    ctx.fillStyle = isPressed ? "#0f172a" : textColor;
    ctx.font = `bold ${Math.round(kh * fontSizeScale)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, kx + kw / 2, ky + kh / 2 + (isPressed ? 2 : 0));

    if (isPressed) {
      activeKeyCenter = { cx: kx + kw / 2, cy: ky + kh / 2, r: Math.max(kw, kh) * 0.72 };
    }
  };

  // 4. Cụm phím điều khiển trên cùng
  let curY = lcdY + lcdH + h * 0.028;
  const ctrlGap = w * 0.022;
  const ctrlW = (lcdW - ctrlGap * 4) / 5;
  const ctrlH = h * 0.044;

  CONTROL_ROWS.forEach((row) => {
    row.forEach((key, cIdx) => {
      const kx = lcdX + cIdx * (ctrlW + ctrlGap);
      let bg = "#334155";
      let fg = "#f8fafc";
      if (key === "SHIFT") fg = "#facc15";
      if (key === "ALPHA") fg = "#f87171";
      if (key === "ON") bg = "#475569";
      renderKey(key, kx, curY, ctrlW, ctrlH, bg, fg, 0.34);
    });
    curY += ctrlH + h * 0.014;
  });

  // 5. Cụm phím hàm khoa học
  curY += h * 0.01;
  const sciGap = w * 0.018;
  const sciW = (lcdW - sciGap * 5) / 6;
  const sciH = h * 0.046;

  SCIENTIFIC_ROWS.forEach((row) => {
    row.forEach((key, cIdx) => {
      const kx = lcdX + cIdx * (sciW + sciGap);
      renderKey(key, kx, curY, sciW, sciH, "#1e293b", "#e2e8f0", 0.36);
    });
    curY += sciH + h * 0.015;
  });

  // 6. Cụm bàn phím số & phép tính
  curY += h * 0.014;
  const numGap = w * 0.022;
  const numW = (lcdW - numGap * 4) / 5;
  const numH = h * 0.062;

  MAIN_KEYPAD_ROWS.forEach((row) => {
    row.forEach((key, cIdx) => {
      const kx = lcdX + cIdx * (numW + numGap);
      let bg = "#f1f5f9";
      let fg = "#0f172a";
      if (key === "DEL" || key === "AC") {
        bg = "#2563eb";
        fg = "#ffffff";
      } else if (["×", "÷", "+", "-", "="].includes(key)) {
        bg = "#cbd5e1";
      }
      renderKey(key, kx, curY, numW, numH, bg, fg, 0.42);
    });
    curY += numH + h * 0.016;
  });

  // 7. Vòng tròn điểm chạm phát sáng
  if (activeKeyCenter) {
    ctx.beginPath();
    ctx.arc(activeKeyCenter.cx, activeKeyCenter.cy, activeKeyCenter.r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.9)";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(activeKeyCenter.cx, activeKeyCenter.cy, activeKeyCenter.r * 1.25, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.4)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
}
