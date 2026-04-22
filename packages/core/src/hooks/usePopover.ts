import { type RefObject, useEffect, useState, useCallback } from 'react';
import type { SelectionInfo, PopoverPosition } from '../types';
import { POPOVER_ESTIMATED_HEIGHT, DATA_ATTR_POPOVER } from '../config';

function calcPosition(
  selectionRect: DOMRect,
  containerEl: HTMLElement,
  popoverOffset: number,
  viewportBottomThreshold: number
): PopoverPosition {
  const containerRect = containerEl.getBoundingClientRect();
  const left = containerRect.left + containerRect.width / 2;
  const spaceBelow = window.innerHeight - selectionRect.bottom;
  const isAbove = spaceBelow < viewportBottomThreshold;
  const top = isAbove
    ? selectionRect.top - popoverOffset
    : selectionRect.bottom + popoverOffset;
  return { left, top, isAbove };
}

/**
 * 管理弹窗的显示/隐藏和位置计算
 *
 * @param selectionInfo 当前有效的选区信息
 * @param targetRef 目标容器的 ref
 * @param onClose 关闭弹窗的回调
 * @param popoverOffset 弹窗与选区的间距
 * @param viewportBottomThreshold 视口底部安全距离
 */
export function usePopover(
  selectionInfo: SelectionInfo | null,
  targetRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  popoverOffset: number,
  viewportBottomThreshold: number
): PopoverPosition | null {
  const [position, setPosition] = useState<PopoverPosition | null>(null);

  useEffect(() => {
    if (!selectionInfo || !targetRef.current) {
      setPosition(null);
      return;
    }
    const pos = calcPosition(selectionInfo.rect, targetRef.current, popoverOffset, viewportBottomThreshold);
    setPosition(pos);
  }, [selectionInfo, targetRef, popoverOffset, viewportBottomThreshold]);

  const handleScroll = useCallback(() => {
    if (position) onClose();
  }, [position, onClose]);

  const handleClickOutside = useCallback(
    (e: MouseEvent) => {
      if (!position) return;
      const target = e.target as Element;
      if (target.closest(`[${DATA_ATTR_POPOVER}]`)) return;
      onClose();
    },
    [position, onClose]
  );

  useEffect(() => {
    if (!position) return;
    window.addEventListener('scroll', handleScroll, true);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [position, handleScroll, handleClickOutside]);

  useEffect(() => {
    if (!selectionInfo) setPosition(null);
  }, [selectionInfo]);

  return position;
}

export { POPOVER_ESTIMATED_HEIGHT };
