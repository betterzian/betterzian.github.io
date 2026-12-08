import type { MarkdownHeading } from 'astro';
import katex from 'katex';

export interface RenderedTocHeading extends MarkdownHeading {
  html: string;
}

interface RawHeading {
  depth: number;
  rawText: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderPlainMarkdown(segment: string): string {
  // Replace Markdown links [label](url) with plain label so we never nest <a> inside TOC <a>
  const unlinked = segment.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  let html = escapeHtml(unlinked);

  // Unescape common Markdown backslash escapes (e.g. \*, \_, \#)
  html = html.replace(/\\([\\`*_{}[\]()#+\-.!|])/g, '$1');

  // Bold (**text**) and italic (*text*)
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');

  return html;
}

function renderMathAndText(segment: string): string {
  // Match inline LaTeX math $...$ (single dollar, not $$)
  const mathRegex = /\$(?!\$)((?:\\.|[^$\\])+?)\$/g;
  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = mathRegex.exec(segment)) !== null) {
    if (match.index > lastIndex) {
      result += renderPlainMarkdown(segment.slice(lastIndex, match.index));
    }
    const expr = match[1].trim();
    try {
      result += katex.renderToString(expr, {
        displayMode: false,
        throwOnError: false,
        strict: 'ignore',
      });
    } catch {
      result += escapeHtml(match[0]);
    }
    lastIndex = mathRegex.lastIndex;
  }

  if (lastIndex < segment.length) {
    result += renderPlainMarkdown(segment.slice(lastIndex));
  }

  return result;
}

export function renderInlineMarkdownHeading(rawText: string): string {
  // Split inline code spans (`...`) first so $ or * inside code stays literal
  const codeRegex = /`([^`]+)`/g;
  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeRegex.exec(rawText)) !== null) {
    if (match.index > lastIndex) {
      result += renderMathAndText(rawText.slice(lastIndex, match.index));
    }
    result += `<code>${escapeHtml(match[1])}</code>`;
    lastIndex = codeRegex.lastIndex;
  }

  if (lastIndex < rawText.length) {
    result += renderMathAndText(rawText.slice(lastIndex));
  }

  return result;
}

function extractRawMarkdownHeadings(rawBody: string): RawHeading[] {
  const lines = rawBody.replace(/\r\n/g, '\n').split('\n');
  const results: RawHeading[] = [];
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Track fenced code blocks (``` or ~~~)
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLen && trimmed === marker) {
        inFence = false;
        fenceChar = '';
        fenceLen = 0;
      }
      continue;
    }

    if (inFence) continue;

    // ATX heading (# ... ######)
    const atxMatch = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (atxMatch) {
      results.push({
        depth: atxMatch[1].length,
        rawText: atxMatch[2].trim(),
      });
      continue;
    }

    // Setext heading (Title\n====== or Title\n------)
    if (i > 0 && /^={3,}\s*$/.test(trimmed)) {
      const prev = lines[i - 1].trim();
      if (prev && !/^([>\-*+]|\d+\.|#|```|~~~|\|)/.test(prev)) {
        results.push({ depth: 1, rawText: prev });
      }
    } else if (i > 0 && /^-{3,}\s*$/.test(trimmed)) {
      const prev = lines[i - 1].trim();
      if (prev && !/^([>\-*+]|\d+\.|#|```|~~~|\|)/.test(prev)) {
        results.push({ depth: 2, rawText: prev });
      }
    }
  }

  return results;
}

export function buildRenderedTocHeadings(
  headings: MarkdownHeading[],
  rawBody?: string
): RenderedTocHeading[] {
  const rawHeadings = rawBody ? extractRawMarkdownHeadings(rawBody) : [];
  const exactMatch =
    rawHeadings.length === headings.length &&
    rawHeadings.every((rh, idx) => rh.depth === headings[idx].depth);

  if (exactMatch) {
    return headings.map((h, idx) => ({
      ...h,
      html: renderInlineMarkdownHeading(rawHeadings[idx].rawText),
    }));
  }

  return headings.map((h) => ({
    ...h,
    html: escapeHtml(h.text),
  }));
}
