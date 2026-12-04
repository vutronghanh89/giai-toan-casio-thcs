// Bộ xử lý giả lập tương tác Casio fx-580VN X (ClassWiz) chạy trực tiếp trên trình duyệt

function gcd(a, b) {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

// Chuyển số thập phân sang phân số tối giản (mẫu số <= 2000)
export function toFractionString(val) {
  if (!Number.isFinite(val)) return "Math ERROR";
  if (Math.abs(val) < 1e-12) return "0";
  const sign = val < 0 ? "-" : "";
  const absVal = Math.abs(val);

  if (Math.abs(absVal - Math.round(absVal)) < 1e-9) {
    return sign + String(Math.round(absVal));
  }

  let bestNum = 1;
  let bestDen = 1;
  let bestErr = Math.abs(absVal - 1);

  for (let den = 2; den <= 2000; den++) {
    const num = Math.round(absVal * den);
    const err = Math.abs(absVal - num / den);
    if (err < bestErr) {
      bestErr = err;
      bestNum = num;
      bestDen = den;
      if (err < 1e-10) break;
    }
  }

  if (bestErr < 1e-7 && bestDen > 1) {
    const g = gcd(bestNum, bestDen);
    return `${sign}${bestNum / g}/${bestDen / g}`;
  }

  return formatDecimal(val);
}

export function formatDecimal(val) {
  if (!Number.isFinite(val)) return "Math ERROR";
  if (Math.abs(val) < 1e-12) return "0";
  const rounded = Number(val.toPrecision(10));
  return String(rounded);
}

// Định dạng nghiệm căn thức bậc hai chuẩn Casio (ví dụ (5+√17)/4)
function formatQuadraticRoot(a, b, delta, isFirst) {
  const twoA = 2 * a;
  const sqrtDelta = Math.sqrt(delta);

  if (Math.abs(sqrtDelta - Math.round(sqrtDelta)) < 1e-9) {
    const s = Math.round(sqrtDelta);
    const num = isFirst ? -b + s : -b - s;
    const val = num / twoA;
    return {
      exact: toFractionString(val),
      decimal: formatDecimal(val)
    };
  }

  const val = isFirst ? (-b + sqrtDelta) / twoA : (-b - sqrtDelta) / twoA;
  if (
    Number.isInteger(a) &&
    Number.isInteger(b) &&
    Number.isInteger(delta)
  ) {
    let outside = 1;
    let inside = Math.round(delta);
    for (let k = Math.floor(Math.sqrt(inside)); k >= 2; k--) {
      if (inside % (k * k) === 0) {
        outside = k;
        inside = inside / (k * k);
        break;
      }
    }
    const signStr = isFirst ? "+" : "-";
    const g = gcd(gcd(Math.abs(b), outside), Math.abs(twoA));
    const bRed = -b / g;
    const outRed = outside / g;
    const denRed = twoA / g;
    const outRedStr = outRed === 1 ? "" : String(outRed);

    if (denRed === 1) {
      const bPart = bRed === 0 ? "" : `${bRed}${signStr}`;
      const prefix = bRed === 0 && !isFirst ? "-" : bPart;
      return {
        exact: `${prefix}${outRedStr}√${inside}`,
        decimal: formatDecimal(val)
      };
    }
    if (denRed === -1) {
      const oppSign = isFirst ? "-" : "+";
      const bPart = -bRed === 0 ? "" : `${-bRed}${oppSign}`;
      const prefix = -bRed === 0 && isFirst ? "-" : bPart;
      return {
        exact: `${prefix}${outRedStr}√${inside}`,
        decimal: formatDecimal(val)
      };
    }
    const bPart = bRed === 0 ? "" : `${bRed}${signStr}`;
    const prefix = bRed === 0 && !isFirst ? "-" : bPart;
    return {
      exact: `(${prefix}${outRedStr}√${inside})/${denRed}`,
      decimal: formatDecimal(val)
    };
  }

  return {
    exact: formatDecimal(val),
    decimal: formatDecimal(val)
  };
}

// Bộ tính biểu thức toán học an toàn
export function evaluateMathExpression(rawExpr, vars = {}) {
  if (!rawExpr || !rawExpr.trim()) return 0;
  const { ans = 0, x = 0, angleUnit = "D" } = vars;

  let expr = rawExpr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, `(${Math.PI})`)
    .replace(/Ans/g, `(${ans})`)
    .replace(/²/g, "**2")
    .replace(/³/g, "**3")
    .replace(/\^/g, "**")
    .replace(/∛\(/g, "Math.cbrt(")
    .replace(/√\(/g, "Math.sqrt(")
    .replace(/√([0-9.]+)/g, "Math.sqrt($1)")
    .replace(/ln\(/g, "Math.log(")
    .replace(/log\(/g, "Math.log10(");

  const toRad = angleUnit === "D" ? `*(${Math.PI}/180)` : "";
  const fromRad = angleUnit === "D" ? `(180/${Math.PI})*` : "";

  expr = expr
    .replace(/asin\(/g, `(${fromRad}Math.asin(`)
    .replace(/acos\(/g, `(${fromRad}Math.acos(`)
    .replace(/atan\(/g, `(${fromRad}Math.atan(`);

  expr = expr.replace(/\b(sin|cos|tan)\(([^()]+)\)/g, (_, fn, inner) => {
    return `Math.${fn}((${inner})${toRad})`;
  });

  expr = expr
    .replace(/(\d)(x|\(|Math\.)/g, "$1*$2")
    .replace(/(\)|x)(\d|\(|x)/g, "$1*$2");

  expr = expr.replace(/\bx\b/g, `(${x})`);

  const openCount = (expr.match(/\(/g) || []).length;
  const closeCount = (expr.match(/\)/g) || []).length;
  if (openCount > closeCount) {
    expr += ")".repeat(openCount - closeCount);
  }

  if (!/^[0-9+\-*/().,\sMathsqrtcbloginaepE]+$/.test(expr)) {
    throw new Error("Syntax ERROR");
  }

  const fn = new Function(`"use strict"; return (${expr});`);
  const result = fn();
  if (typeof result !== "number" || Number.isNaN(result) || !Number.isFinite(result)) {
    throw new Error("Math ERROR");
  }
  return result;
}

export function createInitialEngineState() {
  return {
    mode: "CALC",
    shift: false,
    alpha: false,
    angleUnit: "D",
    ans: 0,
    showDecimal: false,

    expr: "",
    calcResultExact: "",
    calcResultDec: "",
    justEvaluated: false,

    simultUnknowns: 2,
    simultCoeffs: [0, 0, 0, 0, 0, 0],
    simultCell: 0,
    inputBuf: "",
    simultSolutions: [],
    simultSolIndex: 0,
    simultMessage: "",

    polyDegree: 2,
    polyCoeffs: [0, 0, 0],
    polyCell: 0,
    polySolutions: [],
    polySolIndex: 0,
    polyMessage: "",

    tableExpr: "",
    tableStart: 0,
    tableEnd: 5,
    tableStep: 1,
    tableRows: [],
    tableScroll: 0
  };
}

export function stepCasioEngine(prevState, rawKey) {
  const s = { ...prevState };
  const key = rawKey;

  if (key === "SHIFT") {
    s.shift = !s.shift;
    s.alpha = false;
    return s;
  }
  if (key === "ALPHA") {
    s.alpha = !s.alpha;
    s.shift = false;
    return s;
  }

  const isShift = s.shift;
  const isAlpha = s.alpha;
  s.shift = false;
  s.alpha = false;

  if (isShift && key === "MENU") {
    s.angleUnit = s.angleUnit === "D" ? "R" : "D";
    return s;
  }

  if (isShift && key === "AC") {
    s.expr = "";
    s.calcResultExact = "";
    s.calcResultDec = "";
    s.justEvaluated = false;
    return s;
  }

  if (key === "MENU") {
    s.mode = "MENU";
    return s;
  }

  if (key === "ON") {
    s.mode = "CALC";
    s.expr = "";
    s.calcResultExact = "";
    s.calcResultDec = "";
    s.justEvaluated = false;
    return s;
  }

  if (s.mode === "MENU") {
    if (key === "1") {
      s.mode = "CALC";
      s.expr = "";
      s.calcResultExact = "";
      s.calcResultDec = "";
    } else if (key === "8") {
      s.mode = "TABLE_FUNC";
      s.tableExpr = "";
    } else if (key === "9") {
      s.mode = "EQN_MENU";
    }
    return s;
  }

  if (s.mode === "EQN_MENU") {
    if (key === "1") {
      s.mode = "SIMULT_SELECT";
    } else if (key === "2") {
      s.mode = "POLY_SELECT";
    }
    return s;
  }

  if (s.mode === "SIMULT_SELECT") {
    if (key === "2" || key === "3") {
      const n = Number(key);
      s.simultUnknowns = n;
      s.simultCoeffs = new Array(n * (n + 1)).fill(0);
      s.simultCell = 0;
      s.inputBuf = "";
      s.mode = "SIMULT_INPUT";
    }
    return s;
  }

  if (s.mode === "SIMULT_INPUT") {
    if (key === "AC") {
      s.simultCoeffs = new Array(s.simultUnknowns * (s.simultUnknowns + 1)).fill(0);
      s.simultCell = 0;
      s.inputBuf = "";
      return s;
    }
    if (key === "DEL") {
      s.inputBuf = s.inputBuf.slice(0, -1);
      return s;
    }
    if (key === "(-)" || key === "-") {
      if (s.inputBuf.startsWith("-")) s.inputBuf = s.inputBuf.slice(1);
      else s.inputBuf = "-" + s.inputBuf;
      return s;
    }
    if (/^[0-9.]$/.test(key)) {
      if (key === "." && s.inputBuf.includes(".")) return s;
      s.inputBuf += key;
      return s;
    }
    if (key === "LEFT") {
      s.simultCell = Math.max(0, s.simultCell - 1);
      s.inputBuf = "";
      return s;
    }
    if (key === "RIGHT") {
      s.simultCell = Math.min(s.simultCoeffs.length - 1, s.simultCell + 1);
      s.inputBuf = "";
      return s;
    }
    if (key === "=") {
      const val = s.inputBuf === "" || s.inputBuf === "-" ? s.simultCoeffs[s.simultCell] : Number(s.inputBuf);
      const nextCoeffs = [...s.simultCoeffs];
      nextCoeffs[s.simultCell] = Number.isFinite(val) ? val : 0;
      s.simultCoeffs = nextCoeffs;
      s.inputBuf = "";

      if (s.simultCell < nextCoeffs.length - 1) {
        s.simultCell += 1;
      } else {
        s.mode = "SIMULT_RESULT";
        s.showDecimal = false;
        s.simultSolIndex = 0;
        if (s.simultUnknowns === 2) {
          const [a1, b1, c1, a2, b2, c2] = nextCoeffs;
          const D = a1 * b2 - a2 * b1;
          const Dx = c1 * b2 - c2 * b1;
          const Dy = a1 * c2 - a2 * c1;
          if (Math.abs(D) > 1e-11) {
            const rx = Dx / D;
            const ry = Dy / D;
            s.simultMessage = "";
            s.simultSolutions = [
              { label: "x", exact: toFractionString(rx), decimal: formatDecimal(rx) },
              { label: "y", exact: toFractionString(ry), decimal: formatDecimal(ry) }
            ];
          } else if (Math.abs(Dx) < 1e-11 && Math.abs(Dy) < 1e-11) {
            s.simultSolutions = [];
            s.simultMessage = "Infinite Sol";
          } else {
            s.simultSolutions = [];
            s.simultMessage = "No Solution";
          }
        } else {
          const M = [
            nextCoeffs.slice(0, 4),
            nextCoeffs.slice(4, 8),
            nextCoeffs.slice(8, 12)
          ];
          const sol = solve3x3(M);
          if (!sol) {
            s.simultSolutions = [];
            s.simultMessage = "No / Infinite Sol";
          } else {
            s.simultMessage = "";
            s.simultSolutions = ["x", "y", "z"].map((lbl, i) => ({
              label: lbl,
              exact: toFractionString(sol[i]),
              decimal: formatDecimal(sol[i])
            }));
          }
        }
      }
    }
    return s;
  }

  if (s.mode === "SIMULT_RESULT") {
    if (key === "S⇔D") {
      s.showDecimal = !s.showDecimal;
    } else if (key === "=" || key === "DOWN") {
      if (s.simultSolutions.length > 0 && s.simultSolIndex < s.simultSolutions.length - 1) {
        s.simultSolIndex += 1;
      } else {
        s.mode = "SIMULT_INPUT";
        s.simultCell = 0;
        s.inputBuf = "";
      }
    } else if (key === "UP") {
      s.simultSolIndex = Math.max(0, s.simultSolIndex - 1);
    } else if (key === "AC") {
      s.mode = "SIMULT_INPUT";
      s.simultCell = 0;
      s.inputBuf = "";
    }
    return s;
  }

  if (s.mode === "POLY_SELECT") {
    if (key === "2" || key === "3") {
      const deg = Number(key);
      s.polyDegree = deg;
      s.polyCoeffs = new Array(deg + 1).fill(0);
      s.polyCell = 0;
      s.inputBuf = "";
      s.mode = "POLY_INPUT";
    }
    return s;
  }

  if (s.mode === "POLY_INPUT") {
    if (key === "AC") {
      s.polyCoeffs = new Array(s.polyDegree + 1).fill(0);
      s.polyCell = 0;
      s.inputBuf = "";
      return s;
    }
    if (key === "DEL") {
      s.inputBuf = s.inputBuf.slice(0, -1);
      return s;
    }
    if (key === "(-)" || key === "-") {
      if (s.inputBuf.startsWith("-")) s.inputBuf = s.inputBuf.slice(1);
      else s.inputBuf = "-" + s.inputBuf;
      return s;
    }
    if (/^[0-9.]$/.test(key)) {
      if (key === "." && s.inputBuf.includes(".")) return s;
      s.inputBuf += key;
      return s;
    }
    if (key === "LEFT") {
      s.polyCell = Math.max(0, s.polyCell - 1);
      s.inputBuf = "";
      return s;
    }
    if (key === "RIGHT") {
      s.polyCell = Math.min(s.polyCoeffs.length - 1, s.polyCell + 1);
      s.inputBuf = "";
      return s;
    }
    if (key === "=") {
      const val = s.inputBuf === "" || s.inputBuf === "-" ? s.polyCoeffs[s.polyCell] : Number(s.inputBuf);
      const nextCoeffs = [...s.polyCoeffs];
      nextCoeffs[s.polyCell] = Number.isFinite(val) ? val : 0;
      s.polyCoeffs = nextCoeffs;
      s.inputBuf = "";

      if (s.polyCell < nextCoeffs.length - 1) {
        s.polyCell += 1;
      } else {
        s.mode = "POLY_RESULT";
        s.showDecimal = false;
        s.polySolIndex = 0;

        if (s.polyDegree === 2) {
          const [a, b, c] = nextCoeffs;
          if (Math.abs(a) < 1e-12) {
            if (Math.abs(b) < 1e-12) {
              s.polySolutions = [];
              s.polyMessage = "Math ERROR";
            } else {
              const r = -c / b;
              s.polyMessage = "";
              s.polySolutions = [{ label: "x", exact: toFractionString(r), decimal: formatDecimal(r) }];
            }
          } else {
            const delta = b * b - 4 * a * c;
            if (delta < -1e-11) {
              s.polySolutions = [];
              s.polyMessage = "No Real Root";
            } else if (Math.abs(delta) <= 1e-11) {
              const r = -b / (2 * a);
              s.polyMessage = "";
              s.polySolutions = [{ label: "x", exact: toFractionString(r), decimal: formatDecimal(r) }];
            } else {
              const r1 = formatQuadraticRoot(a, b, delta, true);
              const r2 = formatQuadraticRoot(a, b, delta, false);
              s.polyMessage = "";
              s.polySolutions = [
                { label: "x₁", exact: r1.exact, decimal: r1.decimal },
                { label: "x₂", exact: r2.exact, decimal: r2.decimal }
              ];
            }
          }
        } else {
          const [a, b, c, d] = nextCoeffs;
          const roots = solveCubicReal(a, b, c, d);
          if (roots.length === 0) {
            s.polySolutions = [];
            s.polyMessage = "No Real Root";
          } else {
            s.polyMessage = "";
            s.polySolutions = roots.map((r, idx) => ({
              label: roots.length === 1 ? "x" : `x${idx + 1}`,
              exact: toFractionString(r),
              decimal: formatDecimal(r)
            }));
          }
        }
      }
    }
    return s;
  }

  if (s.mode === "POLY_RESULT") {
    if (key === "S⇔D") {
      s.showDecimal = !s.showDecimal;
    } else if (key === "=" || key === "DOWN") {
      if (s.polySolutions.length > 0 && s.polySolIndex < s.polySolutions.length - 1) {
        s.polySolIndex += 1;
      } else {
        s.mode = "POLY_INPUT";
        s.polyCell = 0;
        s.inputBuf = "";
      }
    } else if (key === "UP") {
      s.polySolIndex = Math.max(0, s.polySolIndex - 1);
    } else if (key === "AC") {
      s.mode = "POLY_INPUT";
      s.polyCell = 0;
      s.inputBuf = "";
    }
    return s;
  }

  if (s.mode.startsWith("TABLE_")) {
    if (s.mode === "TABLE_FUNC") {
      if (key === "AC") {
        s.tableExpr = "";
      } else if (key === "DEL") {
        s.tableExpr = s.tableExpr.slice(0, -1);
      } else if (key === "=") {
        if (!s.tableExpr) s.tableExpr = "x²";
        s.mode = "TABLE_START";
        s.inputBuf = "0";
      } else {
        s.tableExpr = appendTokenToExpr(s.tableExpr, key, isShift, isAlpha);
      }
      return s;
    }
    if (s.mode === "TABLE_START" || s.mode === "TABLE_END" || s.mode === "TABLE_STEP") {
      if (key === "AC") {
        s.inputBuf = "";
      } else if (key === "DEL") {
        s.inputBuf = s.inputBuf.slice(0, -1);
      } else if (key === "(-)" || key === "-") {
        s.inputBuf = s.inputBuf.startsWith("-") ? s.inputBuf.slice(1) : "-" + s.inputBuf;
      } else if (/^[0-9.]$/.test(key)) {
        s.inputBuf += key;
      } else if (key === "=") {
        const num = Number(s.inputBuf);
        if (s.mode === "TABLE_START") {
          s.tableStart = Number.isFinite(num) ? num : 0;
          s.mode = "TABLE_END";
          s.inputBuf = "5";
        } else if (s.mode === "TABLE_END") {
          s.tableEnd = Number.isFinite(num) ? num : 5;
          s.mode = "TABLE_STEP";
          s.inputBuf = "1";
        } else if (s.mode === "TABLE_STEP") {
          s.tableStep = Number.isFinite(num) && num > 0 ? num : 1;
          const rows = [];
          for (let xv = s.tableStart; xv <= s.tableEnd + 1e-9 && rows.length < 30; xv += s.tableStep) {
            const cleanX = Number(xv.toFixed(6));
            let fxStr = "ERROR";
            try {
              const fv = evaluateMathExpression(s.tableExpr, { x: cleanX, angleUnit: s.angleUnit });
              fxStr = formatDecimal(fv);
            } catch {
              fxStr = "ERROR";
            }
            rows.push({ x: formatDecimal(cleanX), fx: fxStr });
          }
          s.tableRows = rows;
          s.tableScroll = 0;
          s.mode = "TABLE_VIEW";
        }
      }
      return s;
    }
    if (s.mode === "TABLE_VIEW") {
      if (key === "DOWN") {
        s.tableScroll = Math.min(Math.max(0, s.tableRows.length - 2), s.tableScroll + 1);
      } else if (key === "UP") {
        s.tableScroll = Math.max(0, s.tableScroll - 1);
      } else if (key === "AC") {
        s.mode = "TABLE_FUNC";
      }
      return s;
    }
  }

  if (key === "AC") {
    s.expr = "";
    s.calcResultExact = "";
    s.calcResultDec = "";
    s.justEvaluated = false;
    return s;
  }

  if (key === "DEL") {
    if (s.justEvaluated) {
      s.justEvaluated = false;
    }
    s.expr = s.expr.slice(0, -1);
    return s;
  }

  if (key === "S⇔D") {
    if (s.calcResultExact && s.calcResultDec) {
      s.showDecimal = !s.showDecimal;
    }
    return s;
  }

  if (key === "=") {
    if (!s.expr) return s;
    try {
      const val = evaluateMathExpression(s.expr, { ans: s.ans, angleUnit: s.angleUnit });
      s.ans = val;
      s.calcResultExact = toFractionString(val);
      s.calcResultDec = formatDecimal(val);
      s.showDecimal = false;
      s.justEvaluated = true;
    } catch (err) {
      s.calcResultExact = err.message || "Syntax ERROR";
      s.calcResultDec = s.calcResultExact;
      s.justEvaluated = true;
    }
    return s;
  }

  if (s.justEvaluated) {
    if (["+", "-", "×", "÷", "x²", "x^□", "x⁻¹"].includes(key)) {
      s.expr = "Ans";
    } else {
      s.expr = "";
    }
    s.calcResultExact = "";
    s.calcResultDec = "";
    s.justEvaluated = false;
  }

  s.expr = appendTokenToExpr(s.expr, key, isShift, isAlpha);
  return s;
}

function appendTokenToExpr(expr, key, isShift, isAlpha) {
  if (isShift && key === "×10ˣ") return expr + "π";
  if (isShift && key === "√□") return expr + "∛(";
  if (isShift && key === "x²") return expr + "³";
  if (isShift && key === "sin") return expr + "asin(";
  if (isShift && key === "cos") return expr + "acos(";
  if (isShift && key === "tan") return expr + "atan(";
  if (isAlpha && key === ")") return expr + "x";

  const tokenMap = {
    "√□": "√(",
    "□/□": "/",
    "x²": "²",
    "x^□": "^(",
    "x⁻¹": "^(-1)",
    "log_□□": "log(",
    "ln": "ln(",
    "sin": "sin(",
    "cos": "cos(",
    "tan": "tan(",
    "(-)": "-",
    "×10ˣ": "×10^(",
    "Ans": "Ans",
    "x": "x"
  };

  if (tokenMap[key]) return expr + tokenMap[key];
  if (/^[0-9.+\-×÷()]$/.test(key)) return expr + key;
  return expr;
}

function solve3x3(M) {
  const A = M.map((r) => [...r]);
  for (let i = 0; i < 3; i++) {
    let pivot = i;
    for (let r = i + 1; r < 3; r++) {
      if (Math.abs(A[r][i]) > Math.abs(A[pivot][i])) pivot = r;
    }
    if (Math.abs(A[pivot][i]) < 1e-11) return null;
    [A[i], A[pivot]] = [A[pivot], A[i]];
    for (let r = i + 1; r < 3; r++) {
      const f = A[r][i] / A[i][i];
      for (let c = i; c < 4; c++) A[r][c] -= f * A[i][c];
    }
  }
  const x = [0, 0, 0];
  for (let i = 2; i >= 0; i--) {
    let sum = A[i][3];
    for (let j = i + 1; j < 3; j++) sum -= A[i][j] * x[j];
    x[i] = sum / A[i][i];
  }
  return x;
}

function solveCubicReal(a, b, c, d) {
  if (Math.abs(a) < 1e-12) return [];
  const f = (x) => ((a * x + b) * x + c) * x + d;
  const df = (x) => (3 * a * x + 2 * b) * x + c;
  const roots = [];
  for (let guess = -20; guess <= 20; guess += 2) {
    let x = guess;
    for (let iter = 0; iter < 40; iter++) {
      const y = f(x);
      const dy = df(x);
      if (Math.abs(dy) < 1e-12) break;
      x -= y / dy;
    }
    if (Math.abs(f(x)) < 1e-7 && !roots.some((r) => Math.abs(r - x) < 1e-5)) {
      roots.push(x);
    }
  }
  return roots.sort((p, q) => p - q);
}

export function getEngineLcdDisplay(s) {
  const prefix = `${s.shift ? "[S]" : ""}${s.alpha ? "[A]" : ""}${s.angleUnit} Math`;

  if (s.mode === "MENU") {
    return {
      lcdHeader: `${prefix}  MENU`,
      lcdLines: ["1:Calc  8:Table", "9:Equation/Func"]
    };
  }

  if (s.mode === "EQN_MENU") {
    return {
      lcdHeader: `${prefix}  Equation`,
      lcdLines: ["1:Simultan Equation", "2:Polynomial"]
    };
  }

  if (s.mode === "SIMULT_SELECT") {
    return {
      lcdHeader: `${prefix}  Simultan`,
      lcdLines: ["Number of Unknowns?", "Select 2~3"]
    };
  }

  if (s.mode === "SIMULT_INPUT") {
    const n = s.simultUnknowns;
    const cols = n + 1;
    const activeRow = Math.floor(s.simultCell / cols);
    const activeCol = s.simultCell % cols;
    const vars = n === 2 ? ["x", "y"] : ["x", "y", "z"];

    const formatEqRow = (rowIdx) => {
      if (rowIdx >= n) return "";
      const base = rowIdx * cols;
      let str = "";
      for (let c = 0; c < n; c++) {
        const isEditing = rowIdx === activeRow && c === activeCol;
        const rawVal = isEditing && s.inputBuf !== "" ? s.inputBuf + "_" : String(s.simultCoeffs[base + c]) + (isEditing ? "_" : "");
        if (c === 0) {
          str += `${rawVal}${vars[c]}`;
        } else {
          const numVal = s.simultCoeffs[base + c];
          if (isEditing && s.inputBuf !== "") {
            str += ` + ${rawVal}${vars[c]}`;
          } else if (numVal < 0) {
            str += ` - ${Math.abs(numVal)}${isEditing ? "_" : ""}${vars[c]}`;
          } else {
            str += ` + ${numVal}${isEditing ? "_" : ""}${vars[c]}`;
          }
        }
      }
      const isEditingC = rowIdx === activeRow && activeCol === n;
      const cStr = isEditingC && s.inputBuf !== "" ? s.inputBuf + "_" : String(s.simultCoeffs[base + n]) + (isEditingC ? "_" : "");
      str += ` = ${cStr}`;
      return str;
    };

    const topRow = activeRow === 0 ? 0 : activeRow - 1;
    return {
      lcdHeader: `${prefix}  Simultan`,
      lcdLines: [formatEqRow(topRow), formatEqRow(topRow + 1)]
    };
  }

  if (s.mode === "SIMULT_RESULT") {
    if (s.simultMessage) {
      return {
        lcdHeader: `${prefix}  Simultan`,
        lcdLines: [s.simultMessage, "[AC]:Edit"]
      };
    }
    const idx = s.simultSolIndex;
    const cur = s.simultSolutions[idx];
    const next = s.simultSolutions[idx + 1];
    const fmt = (item) => `${item.label} = ${s.showDecimal ? item.decimal : item.exact}`;
    return {
      lcdHeader: `${prefix}  Simultan`,
      lcdLines: [cur ? fmt(cur) : "", next ? fmt(next) : ""]
    };
  }

  if (s.mode === "POLY_SELECT") {
    return {
      lcdHeader: `${prefix}  Polynomial`,
      lcdLines: ["Polynomial Degree?", "Select 2~3"]
    };
  }

  if (s.mode === "POLY_INPUT") {
    const names = s.polyDegree === 2 ? ["a", "b", "c"] : ["a", "b", "c", "d"];
    const line1 =
      s.polyDegree === 2
        ? `${s.polyCoeffs[0]}x²+${s.polyCoeffs[1]}x+${s.polyCoeffs[2]}=0`
        : `${s.polyCoeffs[0]}x³+${s.polyCoeffs[1]}x²+${s.polyCoeffs[2]}x+${s.polyCoeffs[3]}=0`;
    const curName = names[s.polyCell];
    const curVal = s.inputBuf !== "" ? s.inputBuf + "_" : `${s.polyCoeffs[s.polyCell]}_`;
    return {
      lcdHeader: `${prefix}  Polynomial`,
      lcdLines: [line1, `${curName} = ${curVal}`]
    };
  }

  if (s.mode === "POLY_RESULT") {
    if (s.polyMessage) {
      return {
        lcdHeader: `${prefix}  Polynomial`,
        lcdLines: [s.polyMessage, "[AC]:Edit"]
      };
    }
    const idx = s.polySolIndex;
    const cur = s.polySolutions[idx];
    const next = s.polySolutions[idx + 1];
    const fmt = (item) => `${item.label} = ${s.showDecimal ? item.decimal : item.exact}`;
    return {
      lcdHeader: `${prefix}  Polynomial`,
      lcdLines: [cur ? fmt(cur) : "", next ? fmt(next) : ""]
    };
  }

  if (s.mode === "TABLE_FUNC") {
    return {
      lcdHeader: `${prefix}  Table`,
      lcdLines: [`f(x)=${s.tableExpr}_`, "Press = when done"]
    };
  }

  if (s.mode === "TABLE_START" || s.mode === "TABLE_END" || s.mode === "TABLE_STEP") {
    const promptMap = {
      TABLE_START: "Start?",
      TABLE_END: "End?",
      TABLE_STEP: "Step?"
    };
    return {
      lcdHeader: `${prefix}  Table`,
      lcdLines: [promptMap[s.mode], `${s.inputBuf}_`]
    };
  }

  if (s.mode === "TABLE_VIEW") {
    const r1 = s.tableRows[s.tableScroll];
    const r2 = s.tableRows[s.tableScroll + 1];
    return {
      lcdHeader: `${prefix}  Table`,
      lcdLines: [
        r1 ? `x=${r1.x} | f=${r1.fx}` : "Empty",
        r2 ? `x=${r2.x} | f=${r2.fx}` : ""
      ]
    };
  }

  const displayedRes = s.showDecimal ? s.calcResultDec : s.calcResultExact;
  return {
    lcdHeader: prefix,
    lcdLines: [s.expr ? `${s.expr}${s.justEvaluated ? "" : "_"}` : "_", displayedRes]
  };
}
