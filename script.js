const display = document.getElementById("display");
const keys = document.querySelector(".calculator__keys");
const backgroundNumbers = document.getElementById("backgroundNumbers");

let currentInput = "0";
let operator = null;
let firstValue = null;
let waitingForSecondValue = false;
let shouldResetInput = false;

// Função para criar números de fundo
function createBackgroundNumber(value) {
    const number = document.createElement('div');
    number.className = 'number';
    number.textContent = value;

    // Posição aleatória
    const posX = Math.random() * 80;
    const posY = Math.random() * 80;

    // Atraso aleatório para animação
    const delay = Math.random() * 20;

    number.style.left = `${posX}%`;
    number.style.top = `${posY}%`;
    number.style.animationDelay = `${delay}s`;

    backgroundNumbers.appendChild(number);

    // Remover o elemento após a animação
    setTimeout(() => {
        number.remove();
    }, 20000);
}

// Inicializar alguns números de fundo
for (let i = 0; i < 5; i++) {
    createBackgroundNumber(Math.floor(Math.random() * 10));
}

function updateDisplay() {
    let value = parseFloat(currentInput);
    if (isNaN(value)) {
        display.textContent = "Erro";
    } else if (!isFinite(value)) {
        display.textContent = "Não é possível dividir por zero";
    } else {
        display.textContent = value.toLocaleString('pt-BR', {
            maximumFractionDigits: 10
        });

        // Criar número de fundo com o valor atual (apenas números inteiros de 0 a 9)
        if (Number.isInteger(value) && value >= 0 && value <= 9) {
            createBackgroundNumber(value);
        }
    }
}

function inputDigit(digit) {
    if (waitingForSecondValue || currentInput === "0" || shouldResetInput) {
        currentInput = digit;
        waitingForSecondValue = false;
        shouldResetInput = false;
    } else {
        if (currentInput.length < 12) {
            currentInput += digit;
        }
    }
}

function inputDecimal() {
    if (waitingForSecondValue || shouldResetInput) {
        currentInput = "0.";
        waitingForSecondValue = false;
        shouldResetInput = false;
        return;
    }
    if (!currentInput.includes('.')) {
        currentInput += '.';
    }
}

function handleOperator(nextOperator) {
    const inputValue = parseFloat(currentInput);

    if (firstValue === null && !isNaN(inputValue)) {
        firstValue = inputValue;
    } else if (operator && !shouldResetInput) {
        const result = calculate(firstValue, inputValue, operator);
        currentInput = String(result);
        firstValue = result;
    }

    shouldResetInput = true;
    operator = nextOperator;
    waitingForSecondValue = true;
}

function calculate(a, b, operator) {
    switch (operator) {
        case "add": return a + b;
        case "subtract": return a - b;
        case "multiply": return a * b;
        case "divide":
            if (b === 0) {
                return Infinity;
            }
            return a / b;
        default: return b;
    }
}

function resetCalculator() {
    currentInput = "0";
    operator = null;
    firstValue = null;
    waitingForSecondValue = false;
    shouldResetInput = false;
}

// Listeners de Clique
keys.addEventListener("click", e => {
    if (!e.target.closest("button")) return;

    const key = e.target;
    const digit = key.dataset.digit;
    const action = key.dataset.action;

    if (digit) {
        inputDigit(digit);
    }

    if (action) {
        switch (action) {
            case "all-clear":
                resetCalculator();
                break;
            case "negate":
                currentInput = (parseFloat(currentInput) * -1).toString();
                break;
            case "percent":
                currentInput = (parseFloat(currentInput) / 100).toString();
                break;
            case "backspace":
                if (currentInput.length > 1) {
                    currentInput = currentInput.slice(0, -1);
                } else {
                    currentInput = "0";
                }
                break;
            case "add":
            case "subtract":
            case "multiply":
            case "divide":
                handleOperator(action);
                break;
            case "equals":
                if (operator && firstValue !== null) {
                    const inputValue = parseFloat(currentInput);
                    const result = calculate(firstValue, inputValue, operator);
                    currentInput = String(result);
                    firstValue = null;
                    operator = null;
                    waitingForSecondValue = false;
                    shouldResetInput = true;
                }
                break;
            case "decimal":
                inputDecimal();
                break;
        }
    }

    updateDisplay();
});

// Listener de Teclado
document.addEventListener('keydown', e => {
    const keyMap = {
        '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
        '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
        '.': 'decimal',
        '+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide',
        '=': 'equals', 'Enter': 'equals', 'Escape': 'all-clear',
        'Backspace': 'backspace', '%': 'percent'
    };

    const keyPressed = e.key;
    const actionOrDigit = keyMap[keyPressed];

    if (actionOrDigit) {
        e.preventDefault();

        let button;
        if (actionOrDigit.length === 1 && actionOrDigit !== '.') {
            button = document.querySelector(`button[data-digit="${actionOrDigit}"]`);
        } else {
            button = document.querySelector(`button[data-action="${actionOrDigit}"]`);
        }

        if (button) {
            button.click();
            button.classList.add('key--pressed');
            setTimeout(() => {
                button.classList.remove('key--pressed');
            }, 100);
        }
    }
});

// Inicializa o display
updateDisplay();

// Adicionar números de fundo periodicamente
setInterval(() => {
    createBackgroundNumber(Math.floor(Math.random() * 10));
}, 3000);