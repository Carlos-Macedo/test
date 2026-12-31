import { mountEditors } from './editors';
import type { Processor, Result } from './types';

const modules = import.meta.glob<{ process: Processor }>('./tools/*.ts');
const sampleModules = import.meta.glob<{ certificateSample: (id: string) => string }>('./certificate-examples.ts');
const MAX_BYTES = 1024 * 1024;

export function mount(root: HTMLElement) {
  const id = root.dataset.tool!;
  const load = modules[`./tools/${id}.ts`];
  const input = root.querySelector<HTMLTextAreaElement>('#lab-input');
  const second = root.querySelector<HTMLTextAreaElement>('#lab-second');
  const fileInput = root.querySelector<HTMLInputElement>('#lab-file');
  const output = root.querySelector<HTMLTextAreaElement | HTMLInputElement>('#lab-output')!;
  const status = root.querySelector<HTMLElement>('#lab-status')!;
  const error = root.querySelector<HTMLElement>('#lab-error')!;
  const preview = root.querySelector<HTMLElement>('#lab-preview')!;
  const downloads = root.querySelector<HTMLElement>('#lab-downloads')!;
  const copy = root.querySelector<HTMLButtonElement>('[data-action="copy"]')!;
  const certificateExample = root.dataset.certificateExample === 'true';
  const example = root.querySelector<HTMLButtonElement>('[data-action="example"]')!;
  const controls = [...root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-field]')];
  const defaults = controls.map((control) => control.value);
  const mode = root.querySelector<HTMLSelectElement>('[data-field="mode"]');
  const runButton = root.querySelector<HTMLButtonElement>('[data-action="run"]')!;
  const defaultAction = runButton.textContent!;
  const refreshEditors = mountEditors(root, id, mode);
  const actions: Record<string, Record<string, string>> = {
    json: { Validar: 'Validar JSON', Minificar: 'Minificar JSON' },
    base64: { Decodificar: 'Decodificar Base64' },
    timestamp: { 'Fecha a timestamp': 'Convertir fecha', 'Timestamp actual': 'Obtener timestamp actual' },
    'json-yaml': { 'YAML a JSON': 'Convertir a JSON' },
    'csv-json': { 'JSON a CSV': 'Convertir a CSV' },
  };
  function refresh() {
    runButton.textContent = actions[id]?.[mode?.value ?? ''] ?? defaultAction;
    refreshEditors();
  }

  let generation = 0;
  let timer: ReturnType<typeof setTimeout>;

  function resetResult() {
    generation++;
    output.value = '';
    status.textContent = '';
    error.hidden = true;
    error.textContent = '';
    preview.replaceChildren();
    downloads.replaceChildren();
    copy.disabled = true;
    refresh();
  }

  function download(name: string, data: BlobPart, type: string) {
    const url = URL.createObjectURL(new Blob([data], { type }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function show(result: Result) {
    output.value = result.text;
    copy.disabled = !result.text;
    if (result.preview) preview.append(result.preview);
    const files = result.downloads ?? (result.text
      ? [{ name: `${id}.txt`, type: 'text/plain', data: result.text }]
      : []);
    for (const file of files) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = `Descargar ${file.name}`;
      button.addEventListener('click', () => download(file.name, file.data, file.type));
      downloads.append(button);
    }
    status.textContent = 'Resultado listo.';
    refresh();
  }

  async function run() {
    clearTimeout(timer);
    resetResult();
    const current = generation;
    status.textContent = 'Procesando…';
    const fields = Object.fromEntries(controls.map((control) => [control.dataset.field!, control.value]));
    const text = input?.value ?? '';
    const other = second?.value ?? '';
    try {
      const files = Array.from(fileInput?.files ?? []);
      if (files.reduce((total, file) => total + file.size, 0) > MAX_BYTES) throw new Error('El límite total de archivos es 1 MiB.');
      if (new Blob([text, other, ...Object.values(fields)]).size > MAX_BYTES) throw new Error('La entrada supera 1 MiB en UTF-8.');
      const { process } = await load();
      if (files.length > 32) throw new Error('Selecciona hasta 32 archivos.');
      const buffers = await Promise.all(files.map(async (item) => new Uint8Array(await item.arrayBuffer())));
      const result = await process({ text, second: other, file: buffers[0], files: buffers, fields });
      if (current === generation) show(result);
    } catch (failure) {
      if (current !== generation) return;
      status.textContent = '';
      error.textContent = failure instanceof Error ? failure.message : 'No se pudo procesar la entrada.';
      error.hidden = false;
    }
  }

  function clear() {
    clearTimeout(timer);
    resetResult();
    if (input) input.value = '';
    if (second) second.value = '';
    if (fileInput) fileInput.value = '';
    controls.forEach((control, index) => { control.value = defaults[index]; });
    refresh();
  }

  root.addEventListener('click', async (event) => {
    if (!(event.target instanceof HTMLButtonElement)) return;
    switch (event.target.dataset.action) {
      case 'run': await run(); break;
      case 'clear': clear(); break;
      case 'example':
        clear();
        if (input && certificateExample) {
          const current = generation;
          try {
            const { certificateSample } = await sampleModules['./certificate-examples.ts']();
            if (current !== generation) return;
            input.value = certificateSample(id);
          } catch {
            if (current !== generation) return;
            error.textContent = 'No se pudo cargar el ejemplo público.';
            error.hidden = false;
            return;
          }
        } else if (input) input.value = root.dataset.example ?? '';
        if (second) second.value = root.dataset.exampleSecond ?? '';
        await run();
        break;
      case 'copy':
        try {
          await navigator.clipboard.writeText(output.value);
          status.textContent = 'Resultado copiado.';
        } catch {
          const report = output.closest("details");
          if (report) report.open = true;
          output.focus();
          output.select();
          status.textContent = 'Seleccionamos el resultado para que lo copies.';
        }
    }
  });
  root.addEventListener('input', (event) => {
    if (event.target === output) return;
    if (id === 'colores' && event.target instanceof HTMLInputElement && event.target.dataset.field === 'picker') {
      controls.find((control) => control.dataset.field === 'color')!.value = event.target.value;
    }
    resetResult();
    clearTimeout(timer);
    if (root.dataset.live === 'true') timer = setTimeout(run, 220);
  });
  example.hidden = !certificateExample && root.dataset.example === undefined && controls.length === 0;
  root.hidden = false;
  refresh();
}
