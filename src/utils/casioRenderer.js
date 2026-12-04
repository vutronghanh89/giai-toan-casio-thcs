// Bố cục bàn phím chuẩn Casio fx-580VN X (ClassWiz) với cụm phím điều hướng tròn Replay + Hit-testing tương tác trực tiếp
const SCIENTIFIC_ROWS = [
  [
    { label: "□/□", shift: "d/c", alpha: "" },
    { label: "√□", shift: "∛□", alpha: "" },
    { label: "x²", shift: "x³", alpha: "DEC" },
    { label: "x^□", shift: "ˣ√□", alpha: "HEX" },
    { label: "log_□□", shift: "10^□", alpha: "BIN" },
    { label: "ln", shift: "e^□", alpha: "OCT" }
  ],
  [
    { label: "(-)", shift: "∠", alpha: "A" },
    { label: "°′″", shift: "FACT", alpha: "B" },
    { label: "x⁻¹", shift: "x!", alpha: "C" },
    { label: "sin", shift: "sin⁻¹", alpha: "D" },
    { label: "cos", shift: "cos⁻¹", alpha: "E" },
    { label: "tan", shift: "tan⁻¹", alpha: "F" }
  ],
  [
    { label: "STO", shift: "RECALL", alpha: "" },
    { label: "ENG", shift: "i", alpha: "" },
    { label: "(", shift: "%", alpha: "" },
    { label: ")", shift: ",", alpha: "x" },
    { label: "S⇔D", shift: "a b/c", alpha: "y" },
    { label: "M+", shift: "M-", alpha: "M" }
  ]
];

const MAIN_KEYPAD_ROWS = [
  [
    { label: "7", shift: "CONST", alpha: "" },
    { label: "8", shift: "CONV", alpha: "" },
    { label: "9", shift: "CLR", alpha: "" },
    { label: "DEL", shift: "INS", alpha: "" },
    { label: "AC", shift: "OFF", alpha: "" }
  ],
  [
    { label: "4", shift: "MATRIX", alpha: "" },
    { label: "5", shift: "VECTOR", alpha: "" },
    { label: "6", shift: "FUNC", alpha: "" },
    { label: "×", shift: "nPr", alpha: "" },
    { label: "÷", shift: "nCr", alpha: "" }
  ],
  [
    { label: "1", shift: "STAT", alpha: "" },
    { label: "2", shift: "CMPLX", alpha: "" },
    { label: "3", shift: "BASE", alpha: "" },
    { label: "+", shift: "Pol", alpha: "" },
    { label: "-", shift: "Rec", alpha: "" }
  ],
  [
    { label: "0", shift: "Rnd", alpha: "" },
    { label: ".", shift: "Ran#", alpha: "RanInt" },
    { label: "×10ˣ", shift: "π", alpha: "e" },
    { label: "Ans", shift: "%", alpha: "" },
    { label: "=", shift: "≈", alpha: "" }
  ]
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
  const { lcdHeader = "", lcdLines = [], activeKey = null, hoverKey = null } = state;
  const hitZones = [];

  const calcRatio = 0.475;
  let w = boxW * 0.94;
  let h = w / calcRatio;
  if (h > boxH * 0.96) {
    h = boxH * 0.96;
    w = h * calcRatio;
  }
  const x = boxX + (boxW - w) / 2;
  const y = boxY + (boxH - h) / 2;

  ctx.save();

  drawRoundedRect(ctx, x, y, w, h, w * 0.08);
  const bodyGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  bodyGrad.addColorStop(0, "#27272a");
  bodyGrad.addColorStop(0.5, "#18181b");
  bodyGrad.addColorStop(1, "#09090b");
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#52525b";
  ctx.stroke();

  const inset = w * 0.032;
  drawRoundedRect(ctx, x + inset, y + inset, w - inset * 2, h - inset * 2, w * 0.065);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "#71717a";
  ctx.stroke();

  const padX = w * 0.075;
  ctx.fillStyle = "#f4f4f5";
  ctx.font = `bold ${Math.round(w * 0.056)}px sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("CASIO", x + padX, y + h * 0.052);

  const solarW = w * 0.25;
  const solarH = h * 0.028;
  const solarX = x + w * 0.375;
  const solarY = y + h * 0.027;
  drawRoundedRect(ctx, solarX, solarY, solarW, solarH, 3);
  ctx.fillStyle = "#451a03";
  ctx.fill();
  ctx.strokeStyle = "#78716c";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#38bdf8";
  ctx.font = `italic bold ${Math.round(w * 0.04)}px sans-serif`;
  ctx.textAlign = "right";
  ctx.fillText("fx-580VN X", x + w - padX, y + h * 0.052);

  ctx.fillStyle = "#a1a1aa";
  ctx.font = `bold ${Math.round(w * 0.026)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("C L A S S W I Z", x + w / 2, y + h * 0.071);

  const frameX = x + padX * 0.85;
  const frameY = y + h * 0.078;
  const frameW = w - padX * 1.7;
  const frameH = h * 0.195;
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 8);
  ctx.fillStyle = "#09090b";
  ctx.fill();
  ctx.strokeStyle = "#52525b";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const lcdMargin = w * 0.024;
  const lcdX = frameX + lcdMargin;
  const lcdY = frameY + lcdMargin;
  const lcdW = frameW - lcdMargin * 2;
  const lcdH = frameH - lcdMargin * 2;

  drawRoundedRect(ctx, lcdX, lcdY, lcdW, lcdH, 4);
  ctx.fillStyle = "#ced8c8";
  ctx.fill();

  ctx.fillStyle = "#1e293b";
  ctx.fillRect(lcdX, lcdY, lcdW, lcdH * 0.23);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = `bold ${Math.round(w * 0.031)}px monospace`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(lcdHeader, lcdX + 8, lcdY + lcdH * 0.12);

  ctx.fillStyle = "#09090b";
  ctx.textAlign = "left";
  lcdLines.forEach((line, idx) => {
    const safeLine = String(line || "");
    const baseSize = w * 0.052;
    const scaleDown = safeLine.length > 18 ? Math.max(0.68, 18 / safeLine.length) : 1;
    ctx.font = `bold ${Math.round(baseSize * scaleDown)}px monospace`;
    const lineY = lcdY + lcdH * (0.45 + idx * 0.34);
    ctx.fillText(safeLine, lcdX + 10, lineY);
  });

  let activeKeyHighlight = null;

  const renderKey = (keyObj, kx, ky, kw, kh, bgColor, textColor, fontSizeScale = 0.38, isPill = false) => {
    const label = typeof keyObj === "string" ? keyObj : keyObj.label;
    const shiftText = typeof keyObj === "object" ? keyObj.shift : "";
    const alphaText = typeof keyObj === "object" ? keyObj.alpha : "";

    hitZones.push({ label, x: kx, y: ky, w: kw, h: kh });

    const isPressed =
      activeKey && label.toUpperCase() === activeKey.toUpperCase();
    const isHovered =
      !isPressed && hoverKey && label.toUpperCase() === hoverKey.toUpperCase();

    if (shiftText || alphaText) {
      const subFont = Math.max(8, Math.round(kh * 0.25));
      ctx.font = `bold ${subFont}px sans-serif`;
      ctx.textBaseline = "bottom";
      if (shiftText && alphaText) {
        ctx.fillStyle = "#facc15";
        ctx.textAlign = "left";
        ctx.fillText(shiftText, kx + 1, ky - 1.5);
        ctx.fillStyle = "#f87171";
        ctx.textAlign = "right";
        ctx.fillText(alphaText, kx + kw - 1, ky - 1.5);
      } else if (shiftText) {
        ctx.fillStyle = "#facc15";
        ctx.textAlign = "center";
        ctx.fillText(shiftText, kx + kw / 2, ky - 1.5);
      } else if (alphaText) {
        ctx.fillStyle = "#f87171";
        ctx.textAlign = "center";
        ctx.fillText(alphaText, kx + kw / 2, ky - 1.5);
      }
    }

    const radius = isPill ? kh / 2 : 5;
    drawRoundedRect(ctx, kx, ky + (isPressed ? 2 : 0), kw, kh, radius);
    ctx.fillStyle = isPressed ? "#f59e0b" : bgColor;
    ctx.fill();

    ctx.lineWidth = isPressed ? 2.5 : isHovered ? 1.8 : 1;
    ctx.strokeStyle = isPressed ? "#fef08a" : isHovered ? "#38bdf8" : "#3f3f46";
    ctx.stroke();

    ctx.fillStyle = isPressed ? "#09090b" : textColor;
    ctx.font = `bold ${Math.round(kh * fontSizeScale)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, kx + kw / 2, ky + kh / 2 + (isPressed ? 2 : 0));

    if (isPressed) {
      activeKeyHighlight = { cx: kx + kw / 2, cy: ky + kh / 2, r: Math.max(kw, kh) * 0.72 };
    }
  };

  const ctrlTopY = frameY + frameH + h * 0.024;
  const ctrlZoneH = h * 0.125;
  const sideBtnW = lcdW * 0.145;
  const sideBtnH = ctrlZoneH * 0.34;
  const sideGapX = lcdW * 0.022;

  renderKey({ label: "SHIFT" }, lcdX, ctrlTopY, sideBtnW, sideBtnH, "#27272a", "#facc15", 0.33, true);
  renderKey({ label: "ALPHA" }, lcdX + sideBtnW + sideGapX, ctrlTopY, sideBtnW, sideBtnH, "#27272a", "#f87171", 0.33, true);

  const row2Y = ctrlTopY + ctrlZoneH * 0.54;
  renderKey({ label: "OPTN" }, lcdX, row2Y, sideBtnW, sideBtnH, "#27272a", "#f4f4f5", 0.34, true);
  renderKey({ label: "CALC", shift: "SOLVE" }, lcdX + sideBtnW + sideGapX, row2Y, sideBtnW, sideBtnH, "#27272a", "#f4f4f5", 0.34, true);

  const dpadCx = x + w / 2;
  const dpadCy = ctrlTopY + ctrlZoneH * 0.48;
  const dpadR = ctrlZoneH * 0.48;

  ctx.beginPath();
  ctx.arc(dpadCx, dpadCy, dpadR, 0, Math.PI * 2);
  const dpadGrad = ctx.createRadialGradient(dpadCx - dpadR * 0.3, dpadCy - dpadR * 0.3, 2, dpadCx, dpadCy, dpadR);
  dpadGrad.addColorStop(0, "#71717a");
  dpadGrad.addColorStop(1, "#27272a");
  ctx.fillStyle = dpadGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#a1a1aa";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(dpadCx, dpadCy, dpadR * 0.36, 0, Math.PI * 2);
  ctx.fillStyle = "#18181b";
  ctx.fill();
  ctx.strokeStyle = "#52525b";
  ctx.lineWidth = 1;
  ctx.stroke();

  const dirs = [
    { name: "UP", angle: -Math.PI / 2, symbol: "▲" },
    { name: "DOWN", angle: Math.PI / 2, symbol: "▼" },
    { name: "LEFT", angle: Math.PI, symbol: "◀" },
    { name: "RIGHT", angle: 0, symbol: "▶" }
  ];
  dirs.forEach((d) => {
    const px = dpadCx + Math.cos(d.angle) * (dpadR * 0.68);
    const py = dpadCy + Math.sin(d.angle) * (dpadR * 0.68);
    const hitR = dpadR * 0.34;
    hitZones.push({ label: d.name, x: px - hitR, y: py - hitR, w: hitR * 2, h: hitR * 2 });

    const isDirPressed = activeKey && activeKey.toUpperCase() === d.name;
    const isDirHover = !isDirPressed && hoverKey && hoverKey.toUpperCase() === d.name;

    if (isDirPressed || isDirHover) {
      ctx.beginPath();
      ctx.arc(px, py, dpadR * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = isDirPressed ? "#f59e0b" : "rgba(56, 189, 248, 0.35)";
      ctx.fill();
      if (isDirPressed) {
        activeKeyHighlight = { cx: px, cy: py, r: dpadR * 0.45 };
      }
    }

    ctx.fillStyle = isDirPressed ? "#09090b" : "#e4e4e7";
    ctx.font = `bold ${Math.round(dpadR * 0.26)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(d.symbol, px, py);
  });

  const rightCol1X = lcdX + lcdW - sideBtnW * 2 - sideGapX;
  const rightCol2X = lcdX + lcdW - sideBtnW;

  renderKey({ label: "MENU", shift: "SETUP" }, rightCol1X, ctrlTopY, sideBtnW, sideBtnH, "#27272a", "#f4f4f5", 0.32, true);
  renderKey({ label: "ON" }, rightCol2X, ctrlTopY, sideBtnW, sideBtnH, "#3f3f46", "#f4f4f5", 0.34, true);

  renderKey({ label: "x" }, rightCol1X, row2Y, sideBtnW, sideBtnH, "#27272a", "#f4f4f5", 0.38, true);
  renderKey({ label: "∫dx", shift: "d/dx" }, rightCol2X, row2Y, sideBtnW, sideBtnH, "#27272a", "#f4f4f5", 0.33, true);

  let curY = ctrlTopY + ctrlZoneH + h * 0.025;
  const sciGap = w * 0.018;
  const sciW = (lcdW - sciGap * 5) / 6;
  const sciH = h * 0.043;

  SCIENTIFIC_ROWS.forEach((row) => {
    row.forEach((keyObj, cIdx) => {
      const kx = lcdX + cIdx * (sciW + sciGap);
      renderKey(keyObj, kx, curY, sciW, sciH, "#27272a", "#f4f4f5", 0.36, false);
    });
    curY += sciH + h * 0.021;
  });

  curY += h * 0.01;
  const numGap = w * 0.022;
  const numW = (lcdW - numGap * 4) / 5;
  const numH = h * 0.056;

  MAIN_KEYPAD_ROWS.forEach((row) => {
    row.forEach((keyObj, cIdx) => {
      const kx = lcdX + cIdx * (numW + numGap);
      let bg = "#f4f4f5";
      let fg = "#09090b";
      if (keyObj.label === "DEL" || keyObj.label === "AC") {
        bg = "#1d4ed8";
        fg = "#ffffff";
      } else if (["×", "÷", "+", "-", "="].includes(keyObj.label)) {
        bg = "#e4e4e7";
      }
      renderKey(keyObj, kx, curY, numW, numH, bg, fg, 0.42, false);
    });
    curY += numH + h * 0.021;
  });

  if (activeKeyHighlight) {
    ctx.beginPath();
    ctx.arc(activeKeyHighlight.cx, activeKeyHighlight.cy, activeKeyHighlight.r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.95)";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(activeKeyHighlight.cx, activeKeyHighlight.cy, activeKeyHighlight.r * 1.28, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
  return hitZones;
}
