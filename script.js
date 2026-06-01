/**
 * script.js — JS Calculator
 * ============================================================
 * Features:
 *  - Separate functions for each arithmetic operation
 *  - DOM manipulation via getElementById / querySelector
 *  - Event listeners on all buttons (addEventListener)
 *  - Input validation: empty, non-numeric, division by zero
 *  - Dynamic result update — no page reload
 *  - Animation helpers for visual feedback
 * ============================================================
 */

// ── DOM References ──────────────────────────────────────────

const num1Input = document.getElementById("num1");
const num2Input = document.getElementById("num2");
const resultCard = document.getElementById("result-card");
const resultValue = document.getElementById("result-value");
const resultExpression = document.getElementById("result-expression");
const resultBadge = document.getElementById("result-badge");
const clearBtn = document.getElementById("btn-clear");

// All four operation buttons
const operationButtons = document.querySelectorAll(".op-btn");

// ── Utility: Read & Validate Inputs ─────────────────────────

/**
 * Reads both input fields, validates them, and returns
 * an object with { a, b } on success, or throws an Error.
 *
 * @returns {{ a: number, b: number }}
 * @throws  {Error} descriptive validation message
 */
function getValidatedInputs() {
  const raw1 = num1Input.value.trim();
  const raw2 = num2Input.value.trim();

  // Check for empty fields
  if (raw1 === "" && raw2 === "") {
    throw new Error("⚠️ Both fields are empty. Please enter two numbers.");
  }
  if (raw1 === "") {
    throw new Error("⚠️ The first number is missing.");
  }
  if (raw2 === "") {
    throw new Error("⚠️ The second number is missing.");
  }

  const a = parseFloat(raw1);
  const b = parseFloat(raw2);

  // Check for non-numeric values
  if (isNaN(a)) {
    throw new Error(`⚠️ "${raw1}" is not a valid number.`);
  }
  if (isNaN(b)) {
    throw new Error(`⚠️ "${raw2}" is not a valid number.`);
  }

  return { a, b };
}

// ── Arithmetic Functions ─────────────────────────────────────

/**
 * Adds two numbers.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function add(a, b) {
  return a + b;
}

/**
 * Subtracts b from a.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function subtract(a, b) {
  return a - b;
}

/**
 * Multiplies two numbers.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function multiply(a, b) {
  return a * b;
}

/**
 * Divides a by b.  Throws an Error if b is zero.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 * @throws  {Error} division-by-zero message
 */
function divide(a, b) {
  if (b === 0) {
    throw new Error("🚫 Division by zero is undefined.");
  }
  return a / b;
}

// ── Operation Config Map ─────────────────────────────────────

/**
 * Maps each operation key to its symbol, label and handler.
 * Adding a new operation is as simple as adding one entry here.
 */
const OPERATIONS = {
  add: { symbol: "+", label: "Addition", fn: add },
  subtract: { symbol: "−", label: "Subtraction", fn: subtract },
  multiply: { symbol: "×", label: "Multiplication", fn: multiply },
  divide: { symbol: "÷", label: "Division", fn: divide },
};

// ── Display Helpers ──────────────────────────────────────────

/**
 * Formats a number to at most 10 significant digits
 * to avoid floating-point display noise.
 *
 * @param {number} num
 * @returns {string}
 */
function formatNumber(num) {
  // Use toPrecision to handle floating-point quirks, then strip trailing zeros
  const str = parseFloat(num.toPrecision(10)).toString();
  return str;
}

/**
 * Triggers a CSS animation class on an element once.
 *
 * @param {HTMLElement} el
 * @param {string}      cls  CSS class name
 */
function triggerAnimation(el, cls) {
  el.classList.remove(cls);
  // Force reflow so re-adding the class restarts the animation
  void el.offsetWidth;
  el.classList.add(cls);
}

/**
 * Resets result display state classes.
 */
function clearResultState() {
  resultCard.classList.remove("has-result", "has-error");
}

/**
 * Displays a successful calculation result on the UI.
 *
 * @param {number} result
 * @param {number} a
 * @param {number} b
 * @param {string} symbol  — operator symbol (e.g. "+")
 * @param {string} label   — operation label (e.g. "Addition")
 */
function showResult(result, a, b, symbol, label) {
  clearResultState();

  resultCard.classList.add("has-result");
  resultValue.textContent = formatNumber(result);
  resultExpression.textContent = `${formatNumber(a)} ${symbol} ${formatNumber(b)} = ${formatNumber(result)}`;
  resultBadge.textContent = label;

  triggerAnimation(resultValue, "pop-in");
}

/**
 * Displays an error message on the UI.
 *
 * @param {string} message
 */
function showError(message) {
  clearResultState();

  resultCard.classList.add("has-error");
  resultValue.textContent = message;
  resultExpression.textContent = "";
  resultBadge.textContent = "Error";

  triggerAnimation(resultCard, "shake");
}

/**
 * Resets the result panel to its idle (default) state.
 */
function resetResult() {
  clearResultState();

  resultValue.textContent = "Enter numbers and select an operation";
  resultExpression.textContent = "";
  resultBadge.textContent = "—";
}

// ── Core Handler ─────────────────────────────────────────────

/**
 * Handles a click on any operation button.
 * Reads inputs → validates → calls arithmetic fn → shows result.
 *
 * @param {string} operationKey  e.g. "add" | "subtract" | ...
 */
function handleOperation(operationKey) {
  const op = OPERATIONS[operationKey];
  if (!op) return; // guard: unknown operation key

  try {
    const { a, b } = getValidatedInputs();
    const result = op.fn(a, b);       // may throw (e.g. divide by zero)

    showResult(result, a, b, op.symbol, op.label);
  } catch (err) {
    showError(err.message);
  }
}

// ── Clear Handler ─────────────────────────────────────────────

/**
 * Clears both input fields and resets the result panel.
 */
function handleClear() {
  num1Input.value = "";
  num2Input.value = "";
  resetResult();
  num1Input.focus();
}

// ── Event Listeners ───────────────────────────────────────────

// Attach one listener per operation button using data-operation attribute
operationButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const operation = button.getAttribute("data-operation");
    handleOperation(operation);
  });
});

// Clear button listener
clearBtn.addEventListener("click", handleClear);

// Allow pressing Enter in either input to trigger calculation
// (uses the last clicked operation, or defaults to addition for quick entry)
num1Input.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    num2Input.focus();
  }
});

num2Input.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    // Re-run the most recent operation if available, otherwise show prompt
    if (lastOperation) {
      handleOperation(lastOperation);
    } else {
      handleOperation("add"); // sensible default
    }
  }
});

// ── Track Last Used Operation ─────────────────────────────────

/**
 * Stores the key of the most-recently-clicked operation.
 * Used by the Enter-key shortcut on num2.
 * @type {string|null}
 */
let lastOperation = null;

operationButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    lastOperation = button.getAttribute("data-operation");
  });
});

// ── Live Input Feedback ───────────────────────────────────────

// If the user edits an input while a result is shown, fade the result
// gently to indicate the result is now stale.
function onInputChange() {
  if (resultCard.classList.contains("has-result") ||
    resultCard.classList.contains("has-error")) {
    resetResult();
  }
}

num1Input.addEventListener("input", onInputChange);
num2Input.addEventListener("input", onInputChange);

// ── Keyboard Shortcuts ────────────────────────────────────────

/**
 * Global keyboard shortcuts:
 *   +  → Addition
 *   -  → Subtraction
 *   *  → Multiplication
 *   /  → Division
 *   Escape → Clear
 */
document.addEventListener("keydown", function (e) {
  // Don't hijack shortcuts when the user is typing inside an input
  const tag = document.activeElement.tagName.toLowerCase();
  if (tag === "input") return;

  switch (e.key) {
    case "+": handleOperation("add"); break;
    case "-": handleOperation("subtract"); break;
    case "*": handleOperation("multiply"); break;
    case "/": e.preventDefault(); handleOperation("divide"); break;
    case "Escape": handleClear(); break;
    default: break;
  }
});

// ── Initialise ────────────────────────────────────────────────

// Focus the first input on page load for instant usability
window.addEventListener("DOMContentLoaded", function () {
  num1Input.focus();
});
