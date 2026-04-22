import { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import type { PopoverProps } from '../types';
import { DATA_ATTR_POPOVER } from '../config';

/**
 * 内联编辑浮层组件
 *
 * 通过 ReactDOM.createPortal 渲染到 document.body，
 * 包含指令输入框和确认按钮，支持 loading 状态。
 */
export function Popover({ position, loading, selectedText, onConfirm, onClose, previewTextMaxLength }: PopoverProps) {
  const [instruction, setInstruction] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, []);

  const handleConfirm = () => {
    if (!instruction.trim() || loading) return;
    onConfirm(instruction.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  const transformStyle = position.isAbove ? `translate(-50%, -100%)` : `translate(-50%, 0)`;

  const popoverStyle: React.CSSProperties = {
    position: 'fixed',
    left: position.left,
    top: position.top,
    transform: transformStyle,
    zIndex: 9999,
  };

  const content = (
    <div
      {...{ [DATA_ATTR_POPOVER]: 'true' }}
      style={popoverStyle}
      className="ai-beautify-popover"
      onMouseDown={(e) => e.stopPropagation()}
    >
      {selectedText && (
        <div className="ai-beautify-popover__selection-preview">
          "{selectedText.length > previewTextMaxLength
            ? selectedText.slice(0, previewTextMaxLength) + '…'
            : selectedText}"
        </div>
      )}
      <div className="ai-beautify-popover__inner">
        <span className="ai-beautify-popover__icon">✨</span>
        <input
          ref={inputRef}
          className="ai-beautify-popover__input"
          type="text"
          placeholder="输入指令，如：改得更简洁"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button
          className="ai-beautify-popover__btn"
          onClick={handleConfirm}
          disabled={loading || !instruction.trim()}
        >
          {loading ? <span className="ai-beautify-popover__loading" /> : '执行'}
        </button>
      </div>
    </div>
  );

  return ReactDOM.createPortal(content, document.body);
}
