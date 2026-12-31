const tokenize = /"(?:[^"\\]|\\.)*"|[^\s{}\[\],:"]+|[{}\[\],:]/gs;

export function formatJson(source: string, spaces: number) {
  JSON.parse(source);
  const tokens = source.match(tokenize) ?? [];
  const stack: (Set<string> | null)[] = [];
  const duplicates = new Set<string>();
  let unsafeNumber = false;
  let result = '';
  const newline = () => spaces ? '\n' + ' '.repeat(stack.length * spaces) : '';
  for (const [index, token] of tokens.entries()) {
    const next = tokens[index + 1];
    if (token.startsWith('"') && next === ':') {
      const key: string = JSON.parse(token);
      const keys = stack.at(-1);
      if (keys?.has(key)) duplicates.add(key);
      keys?.add(key);
    }
    if (/^[-\d]/.test(token)) {
      const number = Number(token);
      unsafeNumber ||= !Number.isFinite(number) || (Number.isInteger(number) && !Number.isSafeInteger(number));
    }
    if (token === '}' || token === ']') {
      stack.pop();
      if (tokens[index - 1] !== '{' && tokens[index - 1] !== '[') result += newline();
    }
    result += token;
    if (token === '{' || token === '[') {
      stack.push(token === '{' ? new Set() : null);
      if (stack.length > 128) throw new Error('El JSON supera 128 niveles de anidación.');
      if (next !== '}' && next !== ']') result += newline();
    }
    if (token === ',') result += newline();
    if (token === ':' && spaces) result += ' ';
    if (result.length > 4 * 1024 * 1024) throw new Error('El resultado formateado supera el límite de tamaño.');
  }
  return { result, duplicates: [...duplicates], unsafeNumber };
}
