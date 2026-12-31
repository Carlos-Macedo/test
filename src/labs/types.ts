export interface Field {
  name: string;
  label: string;
  value?: string;
  options?: string[];
  type?: 'text' | 'number' | 'color' | 'datetime-local';
}

export interface Input {
  text: string;
  second: string;
  file?: Uint8Array<ArrayBuffer>;
  files?: Uint8Array<ArrayBuffer>[];
  fields: Record<string, string>;
}

export interface Result {
  text: string;
  preview?: HTMLElement;
  downloads?: { name: string; data: BlobPart; type: string }[];
}

export type Processor = (input: Input) => Result | Promise<Result>;
