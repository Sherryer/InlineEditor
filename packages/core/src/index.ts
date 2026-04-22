// 导入样式文件
import './styles.css';

// 组件
export { InlineEditor } from './InlineEditor';

// 全局配置
export { configure } from './configure';

// 对外类型
export type {
  InlineEditorProps,
  InlineEditorConfig,
  RequestPayload,
  ReplaceInfo,
} from './types';
