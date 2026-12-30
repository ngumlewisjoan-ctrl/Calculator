
// ===== 1. Settings =====
const MAX_DIGITS = 12;

const SYMBOLS = {
    '+': '+',
    '-': '-',
    '*': '×',
    '/': '÷'
};

// ===== 2. Find the parts of the page we need =====
const display = document.getElementById('display');
const expression = document.getElementById('expression');

const numberButtons = document.querySelectorAll('[data-number]');
const operatorButtons = document.querySelectorAll('[data-operator]');
const actionButtons = document.querySelectorAll('[data-action]');

// ===== 3. The memory of the calculator =====
let current = '0';
let stored = null;
let operator = null;
let waiting = false;
let finished = false;
let lastExpression = '';

// ===== 4. Helpers: formatting and calculating =====
function formatNumber(value) {
    return String(parseFloat(value.toPrecision(12)));
}

function calculate() {
    const a = stored;
    const b = parseFloat(current);
    let result = b;

    if (operator === '+') result = a + b;
    if (operator === '-') result = a - b;
    if (operator === '*') result = a * b;

    if (operator === '/') {
        if (b === 0) return null;
        result = a / b;
    }

    if (!isFinite(result)) return null;

    return result;
}

// ===== 5. Actions: what each key does =====
function inputNumber(digit) {
    if (waiting || finished) {
        current = digit;
        waiting = false;
        finished = false;
    } else if (current === '0') {
        current = digit;
    } else if (
        current.replace('-', '').replace('.', '').length < MAX_DIGITS
    ) {
        current += digit;
    }

    render();
}

function inputDot() {
    if (waiting || finished) {
        current = '0.';
        waiting = false;
        finished = false;
    } else if (!current.includes('.')) {
        current += '.';
    }

    render();
}

function chooseOperator(nextOperator) {
    if (operator !== null && !waiting) {
        const result = calculate();

        if (result === null) {
            showError();
            return;
        }

        current = formatNumber(result);
        stored = parseFloat(current);

    } else if (operator === null) {
        stored = parseFloat(current);
    }

    operator = nextOperator;
    waiting = true;
    finished = false;

    render();
}

function equals() {
    if (operator === null || waiting) return;

    const result = calculate();

    if (result === null) {
        showError();
        return;
    }

    lastExpression =
        formatNumber(stored) + ' ' +
        SYMBOLS[operator] + ' ' +
        formatNumber(parseFloat(current)) + ' =';

    current = formatNumber(result);
    stored = null;
    operator = null;
    finished = true;

    render();
}

function clearAll() {
    current = '0';
    stored = null;
    operator = null;
    waiting = false;
    finished = false;
    lastExpression = '';

    render();
}

function backspace() {
    if (waiting || finished) return;

    current = current.slice(0, -1);

    if (current === '' || current === '-') {
        current = '0';
    }

    render();
}

function percent() {
    current = formatNumber(parseFloat(current) / 100);
    waiting = false;
    finished = false;

    render();
}

function negate() {
    if (parseFloat(current) === 0) return;

    if (current.startsWith('-')) {
        current = current.slice(1);
    } else {
        current = '-' + current;
    }

    waiting = false;
    render();
}

function showError() {
    current = '0';
    stored = null;
    operator = null;
    waiting = false;
    finished = true;

    expression.textContent = '';
    display.textContent = 'Error';
}

// ===== 6. Drawing the screen =====
function render() {
    display.textContent = current;

    if (operator !== null) {
        expression.textContent =
            formatNumber(stored) + ' ' + SYMBOLS[operator];

    } else if (finished) {
        expression.textContent = lastExpression;

    } else {
        expression.textContent = '';
    }
}

// ===== 7. Listening to mouse and finger =====
numberButtons.forEach(function(button) {
    button.addEventListener('click', function() {
        const value = button.dataset.number;

        if (value === '.') {
            inputDot();
        } else {
            inputNumber(value);
        }
    });
});

operatorButtons.forEach(function(button) {
    button.addEventListener('click', function() {
        chooseOperator(button.dataset.operator);
    });
});

actionButtons.forEach(function(button) {
    button.addEventListener('click', function() {
        const action = button.dataset.action;

        if (action === 'clear') clearAll();
        if (action === 'backspace') backspace();
        if (action === 'percent') percent();
        if (action === 'negate') negate();
        if (action === 'equals') equals();
    });
});

// ===== 8. Listening to the keyboard =====
document.addEventListener('keydown', function(event) {

    if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }

    const key = event.key;

    if (key.length === 1 && '0123456789'.includes(key)) {
        inputNumber(key);

    } else if (key === '.' || key === ',') {
        inputDot();

    } else if ('+-*/'.includes(key) && key.length === 1) {
        chooseOperator(key);

    } else if (key === 'Enter' || key === '=') {
        equals();

    } else if (key === 'Backspace') {
        backspace();

    } else if (key === 'Escape') {
        clearAll();

    } else if (key === '%') {
        percent();

    } else {
        return;
    }

    event.preventDefault();
});

// ===== 9. Show the calculator when the page opens =====
render();
