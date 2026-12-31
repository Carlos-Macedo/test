self.addEventListener('message', (event: MessageEvent<{ text: string; pattern: string; flags: string }>) => {
  const { text, pattern, flags } = event.data;
  try {
    const expression = new RegExp(pattern, flags);
    const matches = expression.global
      ? Array.from(limit(text.matchAll(expression), 501))
      : [expression.exec(text)].filter((match) => match !== null);
    const clip = (value: string | undefined) => value && value.length > 256 ? value.slice(0, 256) + '…' : value;
    const results = matches.slice(0, 500).map((match) => ({
      index: match.index ?? 0,
      length: match[0].length,
      value: clip(match[0]),
      captures: match.slice(1, 33).map(clip),
      groups: match.groups && Object.fromEntries(Object.entries(match.groups).slice(0, 32)
        .map(([name, value]) => [name, clip(value)])),
    }));
    self.postMessage({ results, truncated: matches.length > 500 });
  } catch (error) {
    self.postMessage({ error: (error as Error).message });
  }
});

function* limit<T>(items: Iterable<T>, count: number) {
  for (const item of items) {
    yield item;
    if (--count === 0) return;
  }
}
