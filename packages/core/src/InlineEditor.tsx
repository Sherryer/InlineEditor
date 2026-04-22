import { useEffect, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom';
import type { InlineEditorProps } from './types';
import { useSelection } from './hooks/useSelection';
import { usePopover } from './hooks/usePopover';
import { useReplace, getLeafBlockElements } from './hooks/useReplace';
import { Popover } from './components/Popover';
import { DATA_ATTR_BLOCK_INDEX } from './config';
import { resolveConfig } from './configure';
import './styles.css';

/**
 * 基于 LCS（最长公共子序列）对比新旧元素文本，返回发生变化 / 新增的元素。
 */
function diffByLCS(oldTexts: string[], newElements: Element[]): Element[] {
  const newTexts = newElements.map(el => (el as HTMLElement).innerText ?? '');
  const m = oldTexts.length;
  const n = newTexts.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = oldTexts[i - 1] === newTexts[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }

  const unchangedIndices = new Set<number>();
  let i = m, j = n;
  while (i > 0 && j > 0) {
    if (oldTexts[i - 1] === newTexts[j - 1]) {
      unchangedIndices.add(j - 1);
      i--; j--;
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  return newElements.filter((_, k) => !unchangedIndices.has(k));
}

/**
 * InlineEditor 组件
 *
 * 在指定区域内为用户提供"选中文字 → 指令输入 → 内容回填"的交互能力。
 *
 * 使用方式：
 * 1. 在希望参与编辑的 block 容器上添加 `data-origin={原始内容}` 属性
 * 2. 在每个 block 容器上添加 `data-block-index={index}` 属性
 * 3. 将 targetRef 指向包含所有 block 的容器元素
 *
 * @example
 * ```tsx
 * import { InlineEditor } from 'inline-editor';
 * import 'inline-editor/style.css';
 *
 * const containerRef = useRef<HTMLDivElement>(null);
 *
 * <div ref={containerRef}>
 *   {messages.map((msg, i) => (
 *     <div
 *       key={i}
 *       data-origin={msg.content}
 *       data-block-index={i}
 *     >
 *       {msg.content}
 *     </div>
 *   ))}
 * </div>
 *
 * <InlineEditor
 *   targetRef={containerRef}
 *   onRequest={async (payload) => {
 *     const result = await callAI(payload);
 *     return result;
 *   }}
 *   onReplace={({ blockIndex, newContent }) => {
 *     setMessages(prev => prev.map((m, i) =>
 *       i === blockIndex ? { ...m, content: newContent } : m
 *     ));
 *   }}
 * />
 * ```
 */
export function InlineEditor({
  targetRef,
  onRequest,
  onReplace,
  onSave,
  onError,
  disabled,
  config: configProp,
}: InlineEditorProps) {
  // 合并全局配置与局部 config prop
  const cfg = resolveConfig(configProp);

  const getBlockContent = useCallback(
    (blockIndex: number): string => {
      const container = targetRef.current;
      if (!container) return '';
      const blockEl = container.querySelector(`[${DATA_ATTR_BLOCK_INDEX}="${blockIndex}"]`);
      if (!blockEl) return '';
      return blockEl.getAttribute('data-origin') ?? '';
    },
    [targetRef]
  );

  const closeRef = useRef<() => void>(() => {});
  const handleClose = useCallback(() => closeRef.current(), []);
  const loadingRef = useRef(false);

  const [selectionInfo, clearSelection] = useSelection(
    targetRef,
    cfg.minSelectionLength,
    disabled,
    loadingRef
  );

  useEffect(() => {
    closeRef.current = clearSelection;
  }, [clearSelection]);

  // resize 时关闭弹窗（节流 200ms）
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const handleResize = () => {
      if (timer !== null) return;
      timer = setTimeout(() => {
        timer = null;
        closeRef.current();
      }, 200);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (timer !== null) clearTimeout(timer);
    };
  }, []);

  const popoverPosition = usePopover(
    selectionInfo,
    targetRef,
    handleClose,
    cfg.popoverOffset,
    cfg.viewportBottomThreshold
  );

  const { loading, animatingBlockIndex, textNodeSnapshot, clearAnimating, handleConfirm } = useReplace({
    targetRef,
    getBlockContent,
    onRequest,
    onReplace,
    onSave,
    onError,
    onClose: handleClose,
    loadingRef,
    nearTextLength: cfg.nearTextLength,
  });

  // 动画：React 重新渲染后，用 LCS diff 找到真正变化的叶子 block 元素并加动画
  useEffect(() => {
    if (animatingBlockIndex === null) return;

    const container = targetRef.current;
    if (!container) return;

    const className = 'ai-beautify-highlight';

    const rafId = requestAnimationFrame(() => {
      const blockEl = container.querySelector(`[${DATA_ATTR_BLOCK_INDEX}="${animatingBlockIndex}"]`);

      if (textNodeSnapshot && blockEl) {
        const { before } = textNodeSnapshot;
        const currentElements = getLeafBlockElements(blockEl);
        const changedEls = diffByLCS(before, currentElements);

        if (changedEls.length > 0) {
          let finishedCount = 0;
          changedEls.forEach((el) => {
            el.classList.add(className);
            const handleEnd = () => {
              el.classList.remove(className);
              el.removeEventListener('animationend', handleEnd);
              finishedCount++;
              if (finishedCount === changedEls.length) clearAnimating();
            };
            el.addEventListener('animationend', handleEnd);
          });
          return;
        }
      }

      // 降级：整个 block 加动画
      const targetEl = blockEl ?? container.querySelector(`[${DATA_ATTR_BLOCK_INDEX}="${animatingBlockIndex}"]`);
      if (!targetEl) return;

      targetEl.classList.add(className);
      const handleAnimationEnd = () => {
        targetEl.classList.remove(className);
        targetEl.removeEventListener('animationend', handleAnimationEnd);
        clearAnimating();
      };
      targetEl.addEventListener('animationend', handleAnimationEnd);
    });

    return () => cancelAnimationFrame(rafId);
  }, [animatingBlockIndex, textNodeSnapshot, targetRef, clearAnimating]);

  const handlePopoverConfirm = useCallback(
    (instruction: string) => {
      if (!selectionInfo) return;
      handleConfirm(selectionInfo, instruction);
    },
    [selectionInfo, handleConfirm]
  );

  const highlightLayer = selectionInfo
    ? ReactDOM.createPortal(
        <div
          style={{ position: 'fixed', top: 0, left: 0, pointerEvents: 'none', zIndex: 10 }}
          className="ai-beautify-selection-group"
        >
          {selectionInfo.rects.map((r, i) => (
            <div
              key={i}
              style={{
                position: 'fixed',
                top: r.top,
                left: r.left,
                width: r.width,
                height: r.height,
                background: 'rgb(99, 102, 241)',
              }}
            />
          ))}
        </div>,
        document.body
      )
    : null;

  if (!popoverPosition || !selectionInfo) {
    return <>{highlightLayer}</>;
  }

  return (
    <>
      {highlightLayer}
      <Popover
        position={popoverPosition}
        loading={loading}
        selectedText={selectionInfo.text}
        onConfirm={handlePopoverConfirm}
        onClose={handleClose}
        previewTextMaxLength={cfg.previewTextMaxLength}
      />
    </>
  );
}
