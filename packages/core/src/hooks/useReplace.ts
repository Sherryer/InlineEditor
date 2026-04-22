import { useState, useCallback } from 'react';
import type { RefObject, MutableRefObject } from 'react';
import type { SelectionInfo, ReplaceInfo, RequestPayload } from '../types';
import { buildMarkdownMap, textOffsetToMarkdownOffset } from '../utils/markdownMapper';
import { expandToSyntaxBoundary } from '../utils/syntaxBoundary';
import { DATA_ATTR_BLOCK_INDEX } from '../config';

/**
 * 修复替换后产生的孤立 markdown 语法符号
 * 策略：对每种成对符号，统计出现次数，若为奇数则删除最后一个孤立的符号
 */
function fixOrphanedMarkdownSyntax(text: string): string {
  const patterns: Array<{ token: string; regex: RegExp }> = [
    { token: '**', regex: /\*\*/g },
    { token: '~~', regex: /~~/g },
    { token: '*',  regex: /(?<!\*)\*(?!\*)/g },
    { token: '`',  regex: /`/g },
  ];

  let result = text;
  for (const { token, regex } of patterns) {
    const matches = result.match(regex);
    if (matches && matches.length % 2 !== 0) {
      const lastIdx = result.lastIndexOf(token);
      result = result.slice(0, lastIdx) + result.slice(lastIdx + token.length);
    }
  }
  return result;
}

const COMPLEX_BLOCK_TAGS = new Set(['PRE', 'CODE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH']);

function isInComplexBlock(range: Range): boolean {
  let node: Node | null = range.commonAncestorContainer;
  while (node) {
    if (node.nodeType === Node.ELEMENT_NODE && COMPLEX_BLOCK_TAGS.has((node as Element).tagName)) {
      return true;
    }
    node = node.parentNode;
  }
  return false;
}

export const BLOCK_LEVEL_SELECTOR = 'p, li, h1, h2, h3, h4, h5, h6, blockquote, pre, td, th';

/**
 * 获取容器内所有"叶子"block 级元素
 */
export function getLeafBlockElements(container: Element): Element[] {
  const all = Array.from(container.querySelectorAll(BLOCK_LEVEL_SELECTOR));
  return all.filter(el => !all.some(other => other !== el && el.contains(other)));
}

function snapshotBlockElements(el: Element): string[] {
  return getLeafBlockElements(el).map(child => (child as HTMLElement).innerText ?? '');
}

interface UseReplaceOptions {
  targetRef: RefObject<HTMLElement | null>;
  getBlockContent: (blockIndex: number) => string;
  onRequest: (payload: RequestPayload) => Promise<string>;
  onReplace: (info: ReplaceInfo) => void;
  onSave?: () => void;
  onError?: (error: unknown) => void;
  onClose: () => void;
  loadingRef: MutableRefObject<boolean>;
  /** selectNearText 前后各截取的字符数 */
  nearTextLength: number;
}

export interface TextNodeSnapshot {
  before: string[];
}

interface UseReplaceReturn {
  loading: boolean;
  animatingBlockIndex: number | null;
  textNodeSnapshot: TextNodeSnapshot | null;
  clearAnimating: () => void;
  handleConfirm: (selectionInfo: SelectionInfo, instruction: string) => Promise<void>;
}

export function useReplace({
  targetRef,
  getBlockContent,
  onRequest,
  onReplace,
  onSave,
  onError,
  onClose,
  loadingRef,
  nearTextLength,
}: UseReplaceOptions): UseReplaceReturn {
  const [loading, setLoading] = useState(false);

  const setLoadingSync = useCallback((val: boolean) => {
    loadingRef.current = val;
    setLoading(val);
  }, [loadingRef]);

  const [animatingBlockIndex, setAnimatingBlockIndex] = useState<number | null>(null);
  const [textNodeSnapshot, setTextNodeSnapshot] = useState<TextNodeSnapshot | null>(null);

  const clearAnimating = useCallback(() => {
    setAnimatingBlockIndex(null);
    setTextNodeSnapshot(null);
  }, []);

  const handleConfirm = useCallback(
    async (selectionInfo: SelectionInfo, instruction: string) => {
      const { text: selectedText, blockIndex } = selectionInfo;

      const selection = window.getSelection();
      let pendingSnapshot: TextNodeSnapshot | null = null;
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        if (isInComplexBlock(range)) return;

        const container = targetRef.current;
        if (container) {
          const blockEl = container.querySelector(`[${DATA_ATTR_BLOCK_INDEX}="${blockIndex}"]`);
          if (blockEl) {
            pendingSnapshot = { before: snapshotBlockElements(blockEl) };
          }
        }
      }

      const markdown = getBlockContent(blockIndex);
      if (!markdown) return;

      setLoadingSync(true);

      try {
        const { map, plainText } = buildMarkdownMap(markdown);

        const cleanSelected = selectedText.replace(/\n/g, '');
        const searchStart = Math.max(0, selectionInfo.plainTextOffset - cleanSelected.length);
        const firstIdx = plainText.indexOf(cleanSelected, searchStart);
        const textStart = firstIdx !== -1 ? firstIdx : plainText.indexOf(cleanSelected);
        if (textStart === -1) {
          console.warn('[InlineEditor] 在纯文本中未找到选中内容，降级使用 plainTextOffset');
        }
        const finalTextStart = textStart !== -1 ? textStart : selectionInfo.plainTextOffset;
        const textEnd = finalTextStart + cleanSelected.length;

        const { mdStart, mdEnd } = textOffsetToMarkdownOffset(map, markdown, finalTextStart, textEnd);
        const { mdStart: safeStart, mdEnd: safeEnd } = expandToSyntaxBoundary(markdown, mdStart, mdEnd);

        const nearBefore = markdown.slice(Math.max(0, safeStart - nearTextLength), safeStart);
        const nearAfter = markdown.slice(safeEnd, safeEnd + nearTextLength);
        const selectOriginText = markdown.slice(safeStart, safeEnd);
        const selectNearText = nearBefore + selectOriginText + nearAfter;

        const payload: RequestPayload = {
          selectedText,
          selectOriginText,
          instruction,
          blockIndex,
          blockStartOffset: safeStart,
          blockEndOffset: safeEnd,
          selectNearText,
          fullBlock: markdown,
        };

        const newText = await onRequest(payload);

        const rawContent = markdown.slice(0, safeStart) + newText + markdown.slice(safeEnd);
        const newContent = fixOrphanedMarkdownSyntax(rawContent);

        onReplace({ blockIndex, newContent });
        setAnimatingBlockIndex(blockIndex);
        setTextNodeSnapshot(pendingSnapshot);
        onSave?.();
        onClose();
      } catch (error) {
        onError?.(error);
        onClose();
      } finally {
        setLoadingSync(false);
      }
    },
    [getBlockContent, onRequest, onReplace, onSave, onError, onClose, setLoadingSync, nearTextLength, targetRef]
  );

  return { loading, animatingBlockIndex, textNodeSnapshot, clearAnimating, handleConfirm };
}
