// Safe calculator (no eval): + - * / % ^, parentheses, × ÷, constants pi / e and functions
// sqrt abs round floor ceil sin cos tan asin acos atan log (base 10) ln exp min max pow.
//
//     calculate('2 * (3 + 4)^2')   // 98
//     calculate('sqrt(2)')         // 1.4142135623730951
//     calculate('2 +')             // null (not a valid expression)

const FUNCTIONS: Record<string, (...args: number[]) => number> = {
    sqrt: Math.sqrt, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil,
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
    log: Math.log10, ln: Math.log, exp: Math.exp, min: Math.min, max: Math.max, pow: Math.pow,
};
const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E };

type Token = { type: 'num'; value: number } | { type: 'op'; value: string } | { type: 'id'; value: string };

function tokenize(source: string): Token[] | null {
    const tokens: Token[] = [];
    const text = source.replace(/×/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^');
    let i = 0;
    while (i < text.length) {
        const char = text[i]!;
        if (/\s/.test(char)) { i++; continue; }
        const number = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(text.slice(i));
        if (number) { tokens.push({ type: 'num', value: parseFloat(number[0]) }); i += number[0].length; continue; }
        const id = /^[a-z]+/i.exec(text.slice(i));
        if (id) { tokens.push({ type: 'id', value: id[0].toLowerCase() }); i += id[0].length; continue; }
        if ('+-*/%^(),'.includes(char)) { tokens.push({ type: 'op', value: char }); i++; continue; }
        return null;
    }
    return tokens;
}

// recursive descent: expr = term (+|- term)* ; term = power (*|/|% power)* ; power = unary (^ power)? ; unary = (+|-) unary | primary
export function calculate(source: string): number | null {
    const parsed = tokenize(source);
    if (!parsed?.length) return null;
    const tokens: Token[] = parsed;
    let pos = 0;

    const peek = () => tokens[pos];
    const isOp = (value: string) => peek()?.type === 'op' && peek()!.value === value;
    const expect = (value: string) => { if (!isOp(value)) throw new Error(`expected ${value}`); pos++; };

    function expr(): number {
        let value = term();
        while (isOp('+') || isOp('-')) value = tokens[pos++]!.value === '+' ? value + term() : value - term();
        return value;
    }
    function term(): number {
        let value = power();
        while (isOp('*') || isOp('/') || isOp('%')) {
            const op = tokens[pos++]!.value;
            const right = power();
            value = op === '*' ? value * right : op === '/' ? value / right : value % right;
        }
        return value;
    }
    function power(): number {
        const base = unary();
        if (isOp('^')) { pos++; return Math.pow(base, power()); } // right-associative
        return base;
    }
    function unary(): number {
        if (isOp('-')) { pos++; return -unary(); }
        if (isOp('+')) { pos++; return unary(); }
        return primary();
    }
    function primary(): number {
        const token = peek();
        if (!token) throw new Error('unexpected end');
        if (token.type === 'num') { pos++; return token.value; }
        if (token.type === 'op' && token.value === '(') { pos++; const value = expr(); expect(')'); return value; }
        if (token.type === 'id') {
            pos++;
            if (token.value in CONSTANTS) return CONSTANTS[token.value]!;
            const fn = FUNCTIONS[token.value];
            if (!fn) throw new Error(`unknown ${token.value}`);
            expect('(');
            const args = [expr()];
            while (isOp(',')) { pos++; args.push(expr()); }
            expect(')');
            return fn(...args);
        }
        throw new Error('unexpected token');
    }

    try {
        const value = expr();
        return pos === tokens.length && Number.isFinite(value) ? value : null;
    } catch {
        return null;
    }
}

// looks like a calculation worth answering: "=…" always, otherwise digits with an operator or a function
export const looksLikeMath = (query: string) => {
    const text = query.trim();
    if (text.startsWith('=')) return text.length > 1;
    return /\d/.test(text) && (/[+\-*/%^×÷]/.test(text.replace(/^-/, '')) || /^[a-z]+\(/i.test(text)) && /^[\d\s.+\-*/%^()×÷,a-z]+$/i.test(text);
};

export const formatNumber = (value: number) => value.toLocaleString(intlLocale(), { maximumFractionDigits: 10 });
