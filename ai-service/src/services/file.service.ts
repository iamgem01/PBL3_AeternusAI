

import type { Buffer } from 'buffer';

const DEFAULT_PREVIEW_LENGTH = 1500;

export async function extractTextFromBuffer(buffer: Buffer, mimeType: string, fileName?: string): Promise<{ text: string; extracted: boolean }> {
  try {
    // PDF
    if (mimeType === 'application/pdf' || (fileName && fileName.toLowerCase().endsWith('.pdf'))) {
      try {
        const pdfu = await import('pdf-parse');
        const pdf = (pdfu as any).default || pdfu;
        const data: any = await pdf(buffer);
        const text = (data && data.text) ? String(data.text).trim() : '';
        return { text: truncate(text, DEFAULT_PREVIEW_LENGTH), extracted: !!text };
      } catch (e: any) {
        console.warn('⚠️ PDF extraction failed (pdf-parse missing or error):', (e as any)?.message || e);
        return { text: '', extracted: false };
      }
    }

    // DOCX (Mammoth)
    if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || (fileName && fileName.toLowerCase().endsWith('.docx'))) {
      try {
        const mammu = await import('mammoth');
        const mammoth = (mammu as any).default || mammu;
        const result: any = await mammoth.extractRawText({ buffer });
        const text = result?.value ? String(result.value).trim() : '';
        return { text: truncate(text, DEFAULT_PREVIEW_LENGTH), extracted: !!text };
      } catch (e: any) {
        console.warn('⚠️ DOCX extraction failed (mammoth missing or error):', (e as any)?.message || e);
        return { text: '', extracted: false };
      }
    }

    // Plain text / markdown
    if (mimeType.startsWith('text/') || (fileName && (fileName.toLowerCase().endsWith('.txt') || fileName.toLowerCase().endsWith('.md')))) {
      try {
        const text = buffer.toString('utf-8').trim();
        return { text: truncate(text, DEFAULT_PREVIEW_LENGTH), extracted: !!text };
      } catch (e: any) {
        console.warn('⚠️ Text extraction failed:', (e as any)?.message || e);
        return { text: '', extracted: false };
      }
    }

    // Images: attempt OCR with tesseract.js if available (optional dependency)
    if (mimeType.startsWith('image/') || (fileName && (fileName.toLowerCase().endsWith('.png') || fileName.toLowerCase().endsWith('.jpg') || fileName.toLowerCase().endsWith('.jpeg')))) {
      try {
        // @ts-ignore - tesseract.js is optional
        const Tess = await import('tesseract.js').catch(() => null);
        if (!Tess) {
          console.log('ℹ️ tesseract.js not installed, skipping OCR');
          return { text: '', extracted: false };
        }
        const { createWorker } = Tess as any;
        const worker = createWorker();
        await worker.load();
        await worker.loadLanguage('eng');
        await worker.initialize('eng');
        const { data } = await worker.recognize(buffer as any);
        await worker.terminate();
        const text = data?.text ? String(data.text).trim() : '';
        return { text: truncate(text, DEFAULT_PREVIEW_LENGTH), extracted: !!text };
      } catch (e: any) {
        console.warn('⚠️ OCR failed:', (e as any)?.message || e);
        return { text: '', extracted: false };
      }
    }

    // Unknown type - no extraction
    return { text: '', extracted: false };
  } catch (error) {
    console.error('❌ extractTextFromBuffer unexpected error:', error);
    return { text: '', extracted: false };
  }
}

function truncate(s: string, n: number) {
  if (!s) return '';
  return s.length > n ? s.substring(0, n) + '...' : s;
}
