import { type RefObject, useEffect, useRef, useState } from 'react';
import type { SelectionInfo, HighlightRect } from '../types';
import { DATA_ATTR_BLOCK_INDEX, DATA_ATTR_ORIGIN } from '../config';

const COMPLEX_TAGS = new Set(['PRE', 'CODE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH']);

function hasComplexAncestor(startNode: Node | null): boolean {
  let node: Node | null = startNode;
  while (node) {
    if (node.nodeType === Node.ELEMENT_NODE && COMPLEX_TAGS.has((node as Element).tagName)) {
      return true;
    }
    node = node.parentNode;
  }
  return false;
}

function isInComplexBlock(range: Range): boolean {
  if (hasComplexAncestor(range.startContainer)) return true;
  if (hasComplexAncestor(range.endContainer)) return true;
  const fragment = range.cloneContents();
  return Array.from(fragment.querySelectorAll('*')).some(el => COMPLEX_TAGS.has(el.tagName));
}

function findAncestorWithAttr(
  node: Node | null,
  attrName: string,
  attrValue?: string
): Element | null {
  let current: Node | null = node;
  while (current) {
    if (current.nodeType === Node.ELEMENT_NODE) {
      const el = current as Element;
      if (attrValue !== undefined) {
        if (el.getAttribute(attrName) === attrValue) return el;
      } else {
        if (el.hasAttribute(attrName)) return el;
      }
    }
    current = current.parentNode;
  }
  return null;
}

/**
 * 监听目标容器内的文字选中事件，校验有效性并返回选区信息
 *
 * @param targetRef 目标容器的 ref
 * @param minSelectionLength 最小选中字数
 * @param disabled 是否禁用选中交互
 * @param loadingRef 当前是否正在请求中
 */
export function useSelection(
  targetRef: RefObject<HTMLElement | null>,
  minSelectionLength: number,
  disabled?: boolean,
  loadingRef?: RefObject<boolean>
): [SelectionInfo | null, () => void] {
  const [selectionInfo, setSelectionInfo] = useState<SelectionInfo | null>(null);
  const disabledRef = useRef(disabled ?? false);
  useEffect(() => {
    disabledRef.current = disabled ?? false;
  }, [disabled]);

  const clearSelection = () => setSelectionInfo(null);

  useEffect(() => {
    const container = targetRef.current;
    if (!container) return;

    const handleMouseUp = () => {
      if (disabledRef.current || loadingRef?.current) return;

      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;

      const range = selection.getRangeAt(0);
      const selectedText = selection.toString();

      if (selectedText.trim().length < minSelectionLength) return;
      if (!container.contains(range.commonAncestorContainer)) return;

      const startBeautifyEl = findAncestorWithAttr(range.startContainer, DATA_ATTR_ORIGIN);
      if (!startBeautifyEl) return;

      const endBeautifyEl = findAncestorWithAttr(range.endContainer, DATA_ATTR_ORIGIN);
      if (!endBeautifyEl) return;

      const startBlockEl = findAncestorWithAttr(range.startContainer, DATA_ATTR_BLOCK_INDEX);
      const endBlockEl = findAncestorWithAttr(range.endContainer, DATA_ATTR_BLOCK_INDEX);
      if (!startBlockEl || !endBlockEl) return;

      const startBlockIndex = startBlockEl.getAttribute(DATA_ATTR_BLOCK_INDEX);
      const endBlockIndex = endBlockEl.getAttribute(DATA_ATTR_BLOCK_INDEX);
      if (startBlockIndex !== endBlockIndex) return;

      const blockIndex = parseInt(startBlockIndex!, 10);
      if (isNaN(blockIndex)) return;

      if (isInComplexBlock(range)) return;

      const rect = range.getBoundingClientRect();
      const rawRects = Array.from(range.getClientRects());

      // 合并同一视觉行的碎片 rect
      const rects: HighlightRect[] = [];
      for (const r of rawRects) {
        if (r.width === 0 && r.height === 0) continue;
        const existing = rects.find(l => {
          const overlapTop = Math.max(l.top, r.top);
          const overlapBottom = Math.min(l.bottom, r.bottom);
          const overlap = overlapBottom - overlapTop;
          const minHeight = Math.min(l.height, r.height);
          return minHeight > 0 && overlap > minHeight * 0.5;
        });
        if (existing) {
          const newLeft = Math.min(existing.left, r.left);
          const newRight = Math.max(existing.right, r.right);
          const newTop = Math.min(existing.top, r.top);
          const newBottom = Math.max(existing.bottom, r.bottom);
          existing.left = newLeft;
          existing.top = newTop;
          existing.width = newRight - newLeft;
          existing.height = newBottom - newTop;
          existing.right = newRight;
          existing.bottom = newBottom;
        } else {
          rects.push({ top: r.top, left: r.left, width: r.width, height: r.height, right: r.right, bottom: r.bottom });
        }
      }
      if (rects.length === 0 && rect.width > 0) {
        rects.push({ top: rect.top, left: rect.left, width: rect.width, height: rect.height, right: rect.right, bottom: rect.bottom });
      }

      // 计算选中文字在 block 纯文本中的起始偏移
      let plainTextOffset = 0;
      const walker = document.createTreeWalker(startBlockEl, NodeFilter.SHOW_TEXT, null);
      let node = walker.nextNode();
      let found = false;
      while (node) {
        if (node === range.startContainer) {
          const prefix = (node.textContent ?? '').slice(0, range.startOffset);
          plainTextOffset += prefix.split('\n').join('').length;
          found = true;
          break;
        }
        plainTextOffset += (node.textContent ?? '').split('\n').join('').length;
        node = walker.nextNode();
      }
      if (!found) plainTextOffset = 0;

      setSelectionInfo({ text: selectedText, blockIndex, rect, rects, plainTextOffset });
    };

    container.addEventListener('mouseup', handleMouseUp);
    return () => container.removeEventListener('mouseup', handleMouseUp);
  }, [targetRef, minSelectionLength]);

  return [selectionInfo, clearSelection];
}
