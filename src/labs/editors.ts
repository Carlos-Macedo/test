const MAX_HIGHLIGHT = 24_000;
const MAX_LINES = 10_000;

export function mountEditors(root: HTMLElement, id: string, mode: HTMLSelectElement | null) {
  const refresh = [...root.querySelectorAll<HTMLTextAreaElement>('[data-editor]')].map((textarea) => {
    const frame = textarea.closest<HTMLElement>('.lab-editor')!;
    const gutter = frame.querySelector<HTMLElement>('.lab-line-numbers')!;
    const mirror = frame.querySelector<HTMLElement>('.lab-highlight')!;
    let timer: ReturnType<typeof setTimeout>;
    let revision = 0;
    let lineCount = 0;

    function syncScroll() {
      gutter.scrollTop = textarea.scrollTop;
      mirror.scrollTop = textarea.scrollTop;
      mirror.scrollLeft = textarea.scrollLeft;
    }

    function update() {
      clearTimeout(timer);
      const current = ++revision;
      const value = textarea.value;
      const lines = 1 + (value.match(/\n/g)?.length ?? 0);
      if (lines !== lineCount) {
        lineCount = lines;
        gutter.hidden = lines > MAX_LINES;
        frame.style.setProperty('--gutter-width', gutter.hidden ? '0px' : `calc(${String(lines).length}ch + 1.5rem)`);
        gutter.textContent = gutter.hidden ? '' : Array.from({ length: lines }, (_, index) => index + 1).join('\n') + '\n';
      }
      textarea.classList.remove('lab-editor-colored');
      mirror.hidden = true;
      syncScroll();
      const output = textarea.id === 'lab-output';
      const language = id === 'json' && !(output && mode?.value === 'Validar') ? 'json'
        : id === 'json-yaml' ? ((mode?.value === 'JSON a YAML') !== output ? 'json' : 'yaml')
        : id === 'csv-json' && ((mode?.value === 'CSV a JSON') === output) ? 'json'
        : id === 'markdown' ? (output ? 'xml' : 'markdown')
        : '';
      if (!value || !language || value.length > MAX_HIGHLIGHT) return;
      timer = setTimeout(async () => {
        try {
          const { highlight } = await import('./languages');
          if (current !== revision) return;
          mirror.innerHTML = highlight(value, language) + '\n';
          mirror.hidden = false;
          textarea.classList.add('lab-editor-colored');
          syncScroll();
        } catch {
          // Keep the native text editor usable if highlighting cannot load.
        }
      }, 150);
    }

    textarea.addEventListener('scroll', syncScroll);
    return update;
  });
  return () => refresh.forEach((update) => update());
}
