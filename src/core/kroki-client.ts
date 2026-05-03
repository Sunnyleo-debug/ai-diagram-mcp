import axios, { AxiosError } from 'axios';
import { deflate } from 'pako';
import { getConfig, type DiagramType } from './config.js';

export interface RenderResult {
  success: boolean;
  data?: Buffer;
  error?: string;
  contentType?: string;
}

function encodeForUrl(code: string): string {
  const compressed: Uint8Array = deflate(new TextEncoder().encode(code), { level: 9 });
  const base64 = Buffer.from(compressed.buffer, compressed.byteOffset, compressed.byteLength).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_');
}

function getContentType(format: string): string {
  switch (format) {
    case 'svg': return 'image/svg+xml';
    case 'png': return 'image/png';
    case 'pdf': return 'application/pdf';
    default: return 'application/octet-stream';
  }
}

export async function renderDiagram(
  diagramType: DiagramType,
  code: string,
  outputFormat?: string
): Promise<RenderResult> {
  const config = getConfig();
  const format = outputFormat || config.outputFormat;

  const url = `${config.serverUrl}/${diagramType}/${format}`;

  try {
    const response = await axios.post(url, code, {
      headers: {
        'Content-Type': 'text/plain',
        'Accept': getContentType(format),
      },
      timeout: config.timeout,
      responseType: 'arraybuffer',
      maxContentLength: 50 * 1024 * 1024,
    });

    return {
      success: true,
      data: Buffer.from(response.data),
      contentType: getContentType(format),
    };
  } catch (error) {
    if (error instanceof AxiosError) {
      if (error.response) {
        const errorBody = Buffer.from(error.response.data || '').toString('utf-8');
        return {
          success: false,
          error: `Kroki API error (${error.response.status}): ${errorBody}`,
        };
      }
      if (error.code === 'ECONNABORTED') {
        return {
          success: false,
          error: `Request timed out after ${config.timeout}ms`,
        };
      }
      return {
        success: false,
        error: `Network error: ${error.message}`,
      };
    }
    return {
      success: false,
      error: `Unexpected error: ${String(error)}`,
    };
  }
}

export async function renderDiagramViaGet(
  diagramType: DiagramType,
  code: string,
  outputFormat?: string
): Promise<RenderResult> {
  const config = getConfig();
  const format = outputFormat || config.outputFormat;
  const encoded = encodeForUrl(code);
  const url = `${config.serverUrl}/${diagramType}/${format}/${encoded}`;

  try {
    const response = await axios.get(url, {
      timeout: config.timeout,
      responseType: 'arraybuffer',
      maxContentLength: 50 * 1024 * 1024,
    });

    return {
      success: true,
      data: Buffer.from(response.data),
      contentType: getContentType(format),
    };
  } catch (error) {
    if (error instanceof AxiosError) {
      if (error.response) {
        const errorBody = Buffer.from(error.response.data || '').toString('utf-8');
        return {
          success: false,
          error: `Kroki API error (${error.response.status}): ${errorBody}`,
        };
      }
      return {
        success: false,
        error: `Network error: ${error.message}`,
      };
    }
    return {
      success: false,
      error: `Unexpected error: ${String(error)}`,
    };
  }
}
