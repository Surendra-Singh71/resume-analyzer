declare module "pdf-parse/lib/pdf-parse.js" {
  import type { Buffer } from "node:buffer";

  export type PdfParseResult = {
    text: string;
    numpages?: number;
    numrender?: number;
    info?: unknown;
    metadata?: unknown;
    version?: string | null;
  };

  // pdf-parse v1 default export is a function that parses a Buffer and
  // resolves to an object containing `text`.
  const pdfParse: (
    dataBuffer: Buffer,
    options?: Record<string, unknown>,
  ) => Promise<PdfParseResult>;

  export default pdfParse;
}

