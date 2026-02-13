const readline = require('readline');

// CLASS SymbolTable
class SymbolTable {
    // Constructor()
    constructor() {
        // table ← array[26] of undefined
        this.table = new Array(26).fill(undefined);
        // invalidKeyMessage ← 'Invalid key. Key must be a capital letter from A to Z.'
        this.invalidKeyMessage = 'Invalid key. Key must be a capital letter from A to Z.';
    }

    // Insert(key: char, value: number)
    insert(key, value) {
        // if key < 'A' or key > 'Z'
        if (key < 'A' || key > 'Z') {
            // error invalidKeyMessage
            throw new Error(this.invalidKeyMessage);
        }
        // index ← key's ASCII code - 'A's ASCII code
        let index = key.charCodeAt(0) - 'A'.charCodeAt(0);
        // table[index] ← value
        this.table[index] = value;
    }

    // Search(key: char): number
    search(key) {
        // if key < 'A' or key > 'Z'
        if (key < 'A' || key > 'Z') {
            // error invalidKeyMessage
            throw new Error(this.invalidKeyMessage);
        }
        // index ← key's ASCII code - 'A's ASCII code
        let index = key.charCodeAt(0) - 'A'.charCodeAt(0);
        // return table[index]
        return this.table[index];
    }

    // Delete(key: char)
    delete(key) {
        // if key < 'A' or key > 'Z'
        if (key < 'A' || key > 'Z') {
            // error invalidKeyMessage
            throw new Error(this.invalidKeyMessage);
        }
        // index ← key's ASCII code - 'A's ASCII code
        let index = key.charCodeAt(0) - 'A'.charCodeAt(0);
        // table[index] ← undefined
        this.table[index] = undefined;
    }
}

// Global SymbolTable instance
const symbolTable = new SymbolTable();

class Stack {
    constructor() {
        this.items = [];
    }

    push(item) {
        this.items.push(item);
    }

    pop() {
        return this.items.pop();
    }

    top() {
        return this.items[this.items.length - 1];
    }
}

function applyOperator(operand1, operand2, operator) {
    switch (operator) {
        case '+': return operand1 + operand2;
        case '-': return operand1 - operand2;
        case '*': return operand1 * operand2;
        case '/': return operand1 / operand2;
        case '**': return Math.pow(operand1, operand2);
        case '%': return operand1 % operand2;
        default: throw new Error(`Unknown operator: ${operator}`);
    }
}

function applyFunction(operand, functionName) {
    switch (functionName) {
        case 'sin': return Math.sin(operand);
        case 'cos': return Math.cos(operand);
        case 'tan': return Math.tan(operand);
        case 'sqrt': return Math.sqrt(operand);
        case 'log': return Math.log(operand);
        case 'exp': return Math.exp(operand);
        case 'abs': return Math.abs(operand);
        default: throw new Error(`Unknown function: ${functionName}`);
    }
}

function isValidToken(token) {
    return !isNaN(token) || ['+', '-', '*', '/', '**', '%', '=', '!', 'sin', 'cos', 'tan', 'sqrt', 'log', 'exp', 'abs'].includes(token) || token.match(/[A-Z]/);
}

// FUNCTION EvaluatePostfix(expression: array of string): number
function evaluatePostfix(expression) {
    // stack ← new Stack()
    let stack = new Stack();

    // for each token in expression
    for (const token of expression) {
        // if not IsValidToken(token)
        if (!isValidToken(token)) {
            // error 'Invalid token in expression'
            throw new Error(`Invalid token: '${token}' in expression`);
        }
    }

    // for i = 0 to expression.length - 1
    for (let i = 0; i < expression.length; i++) {
        let token = expression[i];

        // if IsNumber(token)
        if (!isNaN(token)) {
            // stack.Push(parseFloat(token))
            stack.push(parseFloat(token));
        }
        // else if IsOperator(token)
        else if (['+', '-', '*', '/', '**', '%'].includes(token)) {
            // if stack.Size() < 2
            if (stack.items.length < 2) {
                // error 'Insufficient operands'
                throw new Error('Invalid Postfix++ expression: insufficient operands');
            }
            // operand2 ← stack.Pop()
            let operand2 = stack.pop();
            // operand1 ← stack.Pop()
            let operand1 = stack.pop();
            // result ← ApplyOperator(operand1, operand2, token)
            let result = applyOperator(operand1, operand2, token);
            // stack.Push(result)
            stack.push(result);
        }
        // else if IsFunction(token)
        else if (['sin', 'cos', 'tan', 'sqrt', 'log', 'exp', 'abs'].includes(token)) {
            // if stack.Size() < 1
            if (stack.items.length < 1) {
                // error 'Insufficient operands for function'
                throw new Error('Invalid Postfix++ expression: insufficient operands for function');
            }
            // operand ← stack.Pop()
            let operand = stack.pop();
            // result ← ApplyFunction(operand, token)
            let result = applyFunction(operand, token);
            // stack.Push(result)
            stack.push(result);
        }
        // else if IsVariableAssignment(token)
        else if (token.match(/[A-Z]/) && expression[i + 1] && !isNaN(expression[i + 1]) && expression[i + 2] === '=') {
            // value ← parseFloat(next token in expression)
            let value = parseFloat(expression[i + 1]);
            // symbolTable.Insert(token, value)
            symbolTable.insert(token, value);
            i += 2; // move to the next token after value and '='
            // stack.Push(value)
            stack.push(value);
        }
        // else if IsVariableDeassignment(token)
        else if (token.match(/[A-Z]/) && expression[i + 1] === '!') {
            // symbolTable.Delete(token)
            symbolTable.delete(token);
            i++; // move to the next token after '!'
        }
        // else if IsVariable(token)
        else if (token.match(/[A-Z]/)) {
            // value ← symbolTable.Search(token)
            let value = symbolTable.search(token);
            // if value is undefined
            if (value === undefined) {
                // error 'Undefined variable'
                throw new Error(`Undefined variable: ${token}`);
            }
            // stack.Push(value)
            stack.push(value);
        }
    }

    // if stack.Size() ≠ 1
    if (stack.items.length !== 1) {
        // error 'Incorrect number of operands'
        throw new Error('Invalid Postfix++ expression: incorrect number of operands');
    }
    // return stack.Top()
    return stack.top();
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function promptAndEvaluate() {
    rl.question('Enter a postfix expression (or type "exit" to quit): ', expression => {
        if (expression.toLowerCase() === 'exit') {
            rl.close();
        } else {
            try {
                let result = evaluatePostfix(expression.split(' '));
                console.log(`Result: ${result}`);
            } catch (error) {
                console.error(`Error: ${error.message}`);
            }
            promptAndEvaluate();
        }
    });
}

promptAndEvaluate();
