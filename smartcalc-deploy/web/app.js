/* SmartCalc — Expression evaluator (JS port of Flex/Yacc style calculator) */

const DEG = Math.PI / 180;
let angleMode = "rad"; // "rad" | "deg"
let lastResult = 0;

const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const historyEl = document.getElementById("history");
const btnDeg = document.getElementById("btn-deg");
const btnRad = document.getElementById("btn-rad");

/* ---------- Angle mode ---------- */
btnDeg.addEventListener("click", () => {
  angleMode = "deg";
  btnDeg.classList.add("active");
  btnRad.classList.remove("active");
  evaluateLive();
});
btnRad.addEventListener("click", () => {
  angleMode = "rad";
  btnRad.classList.add("active");
  btnDeg.classList.remove("active");
  evaluateLive();
});

/* ---------- Tokenizer + Parser (recursive descent) ---------- */
function tokenize(input) {
  const tokens = [];
  let i = 0;
  const s = input.replace(/\s+/g, "");

  while (i < s.length) {
    const c = s[i];

    // Numbers (including scientific notation)
    if (/[0-9.]/.test(c)) {
      const rest = s.slice(i);
      const match = rest.match(/^[0-9]+(\.[0-9]+)?([eE][+-]?[0-9]+)?/);
      if (!match) throw new Error("Invalid number");
      tokens.push({ type: "number", value: parseFloat(match[0]) });
      i += match[0].length;
      continue;
    }

    // Identifiers / functions / constants (including π)
    if (/[a-zA-Zπ]/.test(c)) {
      if (c === "π") {
        tokens.push({ type: "ident", value: "pi" });
        i++;
        continue;
      }
      let id = "";
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) id += s[i++];
      tokens.push({ type: "ident", value: id.toLowerCase() });
      continue;
    }

    // Operators
    if ("+-*/%^(),".includes(c)) {
      tokens.push({ type: "op", value: c });
      i++;
      continue;
    }

    // Unicode operators from the UI
    if (c === "×") { tokens.push({ type: "op", value: "*" }); i++; continue; }
    if (c === "÷") { tokens.push({ type: "op", value: "/" }); i++; continue; }
    if (c === "−") { tokens.push({ type: "op", value: "-" }); i++; continue; }
    if (c === "√") { tokens.push({ type: "ident", value: "sqrt" }); i++; continue; }

    throw new Error(`Unexpected character: ${c}`);
  }
  return tokens;
}

function Parser(tokens) {
  this.tokens = tokens;
  this.pos = 0;
}

Parser.prototype.peek = function () {
  return this.tokens[this.pos];
};

Parser.prototype.consume = function (expected) {
  const t = this.tokens[this.pos];
  if (!t) throw new Error("Unexpected end of expression");
  if (expected && t.value !== expected && t.type !== expected) {
    throw new Error(`Expected ${expected}, got ${t.value || t.type}`);
  }
  this.pos++;
  return t;
};

Parser.prototype.parse = function () {
  if (this.tokens.length === 0) return 0;
  const val = this.parseExpression();
  if (this.pos < this.tokens.length) {
    throw new Error("Unexpected token: " + (this.peek().value || this.peek().type));
  }
  return val;
};

Parser.prototype.parseExpression = function () {
  let left = this.parseTerm();
  while (this.peek() && (this.peek().value === "+" || this.peek().value === "-")) {
    const op = this.consume().value;
    const right = this.parseTerm();
    left = op === "+" ? left + right : left - right;
  }
  return left;
};

Parser.prototype.parseTerm = function () {
  let left = this.parsePower();
  while (this.peek() && (this.peek().value === "*" || this.peek().value === "/" || this.peek().value === "%")) {
    const op = this.consume().value;
    const right = this.parsePower();
    if (op === "*") left *= right;
    else if (op === "/") {
      if (right === 0) throw new Error("Division by zero");
      left /= right;
    } else {
      if (right === 0) throw new Error("Modulo by zero");
      left %= right;
    }
  }
  return left;
};

Parser.prototype.parsePower = function () {
  let left = this.parseUnary();
  if (this.peek() && this.peek().value === "^") {
    this.consume();
    const right = this.parsePower(); // right-assoc
    left = Math.pow(left, right);
  }
  return left;
};

Parser.prototype.parseUnary = function () {
  if (this.peek() && this.peek().value === "-") {
    this.consume();
    return -this.parseUnary();
  }
  if (this.peek() && this.peek().value === "+") {
    this.consume();
    return this.parseUnary();
  }
  return this.parsePrimary();
};

Parser.prototype.parsePrimary = function () {
  const t = this.peek();
  if (!t) throw new Error("Unexpected end of expression");

  if (t.type === "number") {
    this.consume();
    return t.value;
  }

  if (t.type === "ident") {
    const name = t.value;
    this.consume();

    // constants
    if (name === "pi" || name === "π") return Math.PI;
    if (name === "e") return Math.E;

    // function call
    if (this.peek() && this.peek().value === "(") {
      this.consume("(");
      const args = [];
      if (!(this.peek() && this.peek().value === ")")) {
        args.push(this.parseExpression());
        while (this.peek() && this.peek().value === ",") {
          this.consume(",");
          args.push(this.parseExpression());
        }
      }
      this.consume(")");
      return callFn(name, args);
    }

    throw new Error(`Unknown identifier: ${name}`);
  }

  if (t.value === "(") {
    this.consume("(");
    const val = this.parseExpression();
    this.consume(")");
    return val;
  }

  throw new Error(`Unexpected token: ${t.value || t.type}`);
};

function toRad(x) {
  return angleMode === "deg" ? x * DEG : x;
}
function fromRad(x) {
  return angleMode === "deg" ? x / DEG : x;
}

function callFn(name, args) {
  const a = args[0];
  switch (name) {
    case "sin":  return Math.sin(toRad(a));
    case "cos":  return Math.cos(toRad(a));
    case "tan":  return Math.tan(toRad(a));
    case "asin": return fromRad(Math.asin(a));
    case "acos": return fromRad(Math.acos(a));
    case "atan": return fromRad(Math.atan(a));
    case "sinh": return Math.sinh(a);
    case "cosh": return Math.cosh(a);
    case "tanh": return Math.tanh(a);
    case "exp":  return Math.exp(a);
    case "log":
    case "log10": return Math.log10(a);
    case "ln":   return Math.log(a);
    case "sqrt":
      if (a < 0) throw new Error("sqrt of negative");
      return Math.sqrt(a);
    case "abs":  return Math.abs(a);
    case "ceil": return Math.ceil(a);
    case "floor":return Math.floor(a);
    case "pow":
      if (args.length < 2) throw new Error("pow needs 2 arguments");
      return Math.pow(args[0], args[1]);
    default:
      throw new Error(`Unknown function: ${name}`);
  }
}

function evaluate(expr) {
  if (!expr || !expr.trim()) return 0;
  // replace some common aliases
  expr = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "pi");
  const tokens = tokenize(expr);
  const parser = new Parser(tokens);
  return parser.parse();
}

/* ---------- UI helpers ---------- */
function formatNumber(n) {
  if (!Number.isFinite(n)) return String(n);
  // avoid ugly floating point
  const s = Number(n.toPrecision(12)).toString();
  return s;
}

function evaluateLive() {
  const expr = expressionEl.textContent.trim();
  if (!expr) {
    resultEl.textContent = "0";
    return;
  }
  try {
    const val = evaluate(expr);
    lastResult = val;
    resultEl.textContent = formatNumber(val);
    resultEl.style.color = "var(--accent)";
  } catch (e) {
    resultEl.textContent = "…";
    resultEl.style.color = "var(--text-muted)";
  }
}

function commitEquals() {
  const expr = expressionEl.textContent.trim();
  if (!expr) return;
  try {
    const val = evaluate(expr);
    lastResult = val;
    historyEl.textContent = expr + " =";
    expressionEl.textContent = formatNumber(val);
    resultEl.textContent = formatNumber(val);
    resultEl.style.color = "var(--accent)";
    // move cursor to end
    placeCaretAtEnd(expressionEl);
  } catch (e) {
    resultEl.textContent = e.message || "Error";
    resultEl.style.color = "var(--danger)";
  }
}

function placeCaretAtEnd(el) {
  el.focus();
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

function insertText(text) {
  expressionEl.focus();
  document.execCommand("insertText", false, text);
  evaluateLive();
}

/* ---------- Button handlers ---------- */
document.querySelectorAll(".key").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.num !== undefined) {
      insertText(btn.dataset.num);
    } else if (btn.dataset.op !== undefined) {
      insertText(btn.dataset.op);
    } else if (btn.dataset.const !== undefined) {
      insertText(btn.dataset.const === "pi" ? "π" : "e");
    } else if (btn.dataset.fn !== undefined) {
      const fn = btn.dataset.fn;
      if (fn === "pow") insertText("pow(");
      else if (fn === "sqrt") insertText("sqrt(");
      else insertText(fn + "(");
    } else if (btn.dataset.action === "clear") {
      expressionEl.textContent = "";
      historyEl.textContent = "";
      resultEl.textContent = "0";
      resultEl.style.color = "var(--accent)";
    } else if (btn.dataset.action === "backspace") {
      expressionEl.focus();
      document.execCommand("delete");
      evaluateLive();
    } else if (btn.dataset.action === "equals") {
      commitEquals();
    }
  });
});

/* Keyboard support */
expressionEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    commitEquals();
  }
});

expressionEl.addEventListener("input", evaluateLive);

// initial focus
expressionEl.focus();
