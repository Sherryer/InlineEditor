import type { RefObject } from 'react';

// ─── 用户可配置项 ─────────────────────────────────────────────────────────────

/**
 * InlineEditor 用户可配置项
 *
 * 可通过两种方式设置（优先级：Props > configure() > 内置默认值）：
 * 1. 全局：调用 configure(options) 一次性设置所有实例的默认值
 * 2. 局部：在 <InlineEditor config={...} /> 的 config prop 中覆盖单个实例
 */
export interface InlineEditorConfig {
  /** 最小选中字数，低于此值不触发弹窗。默认 2 */
  minSelectionLength?: number;
  /** 弹窗选中文字预览的最大截断长度（超出后显示省略号）。默认 80 */
  previewTextMaxLength?: number;
  /** 弹窗距离选区的间距（px）。默认 8 */
  popoverOffset?: number;
  /** 视口底部安全距离（px），用于判断是否需要翻转弹窗。默认 120 */
  viewportBottomThreshold?: number;
  /** selectNearText 前后各截取的字符数，用于构建 AI 请求上下文。默认 20 */
  nearTextLength?: number;
}

// ─── 内部类型 ─────────────────────────────────────────────────────────────────

/** 高亮矩形（用于选区高亮层渲染） */
export interface HighlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

/** 选区信息 */
export interface SelectionInfo {
  /** 选中的纯文本内容 */
  text: string;
  /** 所在 block 的索引（来自 data-block-index 属性） */
  blockIndex: number;
  /** 选区的 DOMRect 位置信息（用于弹窗定位） */
  rect: DOMRect;
  /** 选区每行精确的矩形列表（用于高亮层渲染，position: fixed 坐标） */
  rects: HighlightRect[];
  /** 选中文字在 block 纯文本中的起始偏移（用于精确定位，避免重复内容匹配错位） */
  plainTextOffset: number;
}

/** 弹窗位置信息 */
export interface PopoverPosition {
  /** 弹窗左侧位置（px） */
  left: number;
  /** 弹窗顶部位置（px） */
  top: number;
  /** 弹窗是否显示在选区上方（翻转模式） */
  isAbove: boolean;
}

// ─── 对外暴露类型 ─────────────────────────────────────────────────────────────

/** onRequest 的入参结构 */
export interface RequestPayload {
  /** 用户选中的纯文本内容 */
  selectedText: string;
  /** 用户选中的 markdown 文本内容 */
  selectOriginText: string;
  /** 用户输入的优化指令 */
  instruction: string;
  /** 选中内容所在 block 的索引 */
  blockIndex: number;
  /** 选中文字在 block 原始内容中的起始字符偏移（相对于 fullBlock） */
  blockStartOffset: number;
  /** 选中文字在 block 原始内容中的结束字符偏移（相对于 fullBlock，不含） */
  blockEndOffset: number;
  /** 选中文字前后各 nearTextLength 个字符与选中内容拼接的上下文片段（原始内容，非渲染后文本） */
  selectNearText: string;
  /** 整个 block 的原始内容（data-origin 属性值） */
  fullBlock: string;
}

/** onReplace 回调参数 */
export interface ReplaceInfo {
  /** 被替换的 block 索引 */
  blockIndex: number;
  /** 替换后的完整 markdown 字符串 */
  newContent: string;
}

/** InlineEditor 组件 Props */
export interface InlineEditorProps {
  /** 监听选中事件的目标容器区域 */
  targetRef: RefObject<HTMLElement | null>;
  /** 请求函数，接收选中内容和指令，返回处理后的文本 */
  onRequest: (payload: RequestPayload) => Promise<string>;
  /** 回填回调，外部用于更新 state */
  onReplace: (info: ReplaceInfo) => void;
  /** 持久化回调，在 onReplace 调用后触发 */
  onSave?: () => void;
  /** 错误回调，请求失败时触发 */
  onError?: (error: unknown) => void;
  /** 禁用选中交互（如流式输出进行中时传 true） */
  disabled?: boolean;
  /** 局部配置，优先级高于 configure() 全局配置 */
  config?: InlineEditorConfig;
}

/** Popover 组件 Props（内部使用） */
export interface PopoverProps {
  /** 弹窗位置 */
  position: PopoverPosition;
  /** 是否显示 loading 状态 */
  loading: boolean;
  /** 当前选中的文字，显示在输入框上方作为提示 */
  selectedText: string;
  /** 点击确认按钮的回调 */
  onConfirm: (instruction: string) => void;
  /** 关闭弹窗的回调 */
  onClose: () => void;
  /** 选中文字预览最大截断长度 */
  previewTextMaxLength: number;
}
