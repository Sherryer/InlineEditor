import type { InlineEditorConfig } from './types';
import {
  MIN_SELECTION_LENGTH,
  PREVIEW_TEXT_MAX_LENGTH,
  POPOVER_OFFSET,
  VIEWPORT_BOTTOM_THRESHOLD,
  NEAR_TEXT_LENGTH,
} from './config';

/** 内置默认配置 */
const DEFAULT_CONFIG: Required<InlineEditorConfig> = {
  minSelectionLength: MIN_SELECTION_LENGTH,
  previewTextMaxLength: PREVIEW_TEXT_MAX_LENGTH,
  popoverOffset: POPOVER_OFFSET,
  viewportBottomThreshold: VIEWPORT_BOTTOM_THRESHOLD,
  nearTextLength: NEAR_TEXT_LENGTH,
};

/** 全局配置（由 configure() 写入） */
let globalConfig: Required<InlineEditorConfig> = { ...DEFAULT_CONFIG };

/**
 * 全局配置 InlineEditor 的默认行为
 *
 * 调用后对所有实例生效，可被单个实例的 config prop 覆盖。
 *
 * @example
 * ```ts
 * import { configure } from 'inline-editor';
 *
 * configure({
 *   minSelectionLength: 5,
 *   nearTextLength: 50,
 * });
 * ```
 */
export function configure(options: InlineEditorConfig): void {
  globalConfig = { ...globalConfig, ...options };
}

/**
 * 合并全局配置与局部 config prop，返回最终生效的配置
 * 优先级：局部 config prop > configure() 全局配置 > 内置默认值
 */
export function resolveConfig(localConfig?: InlineEditorConfig): Required<InlineEditorConfig> {
  if (!localConfig) return globalConfig;
  return { ...globalConfig, ...localConfig };
}
