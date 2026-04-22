// ─── 选区行为 ────────────────────────────────────────────────────────────────

/** 最小选中字数限制，低于此值不触发弹窗 */
export const MIN_SELECTION_LENGTH = 2;

// ─── 弹窗 UI ─────────────────────────────────────────────────────────────────

/** 弹窗距离选区的间距（px） */
export const POPOVER_OFFSET = 8;

/** 弹窗预估高度（px），用于翻转判断 */
export const POPOVER_ESTIMATED_HEIGHT = 56;

/** 视口底部安全距离（px），用于判断是否需要翻转弹窗 */
export const VIEWPORT_BOTTOM_THRESHOLD = 120;

/** 弹窗选中文字预览的最大截断长度（超出后显示省略号） */
export const PREVIEW_TEXT_MAX_LENGTH = 80;

// ─── 动画 ─────────────────────────────────────────────────────────────────────

/** 淡入动画时长（ms） */
export const FADE_IN_DURATION = 300;

// ─── 请求上下文 ───────────────────────────────────────────────────────────────

/** selectNearText 前后各截取的字符数 */
export const NEAR_TEXT_LENGTH = 20;

// ─── DOM 属性名 ───────────────────────────────────────────────────────────────

/** block 索引属性名 */
export const DATA_ATTR_BLOCK_INDEX = 'data-block-index';

/** data-origin 属性名，用于标记参与编辑的 block 并存储原始内容 */
export const DATA_ATTR_ORIGIN = 'data-origin';

/** Popover DOM 标记属性名，用于点击外部关闭时排除弹窗自身 */
export const DATA_ATTR_POPOVER = 'data-inline-editor-popover';
