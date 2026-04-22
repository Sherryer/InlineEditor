# InlineEditor

> 面向前端开发者的接入指南

---

## 功能简介

`InlineEditor` 是一个"选中文字 → 指令输入 → AI 优化 → 回填"的交互组件。

用户在页面上选中一段文字后，会弹出一个输入框，输入优化指令（如"改得更简洁"、"翻译成英文"），组件调用你提供的 AI 接口，将返回结果精准替换回原文，并触发高亮动画。

---

## 快速接入（3 步）

### 第 1 步：在内容容器上挂 ref

```tsx
const containerRef = useRef<HTMLDivElement>(null);

<div ref={containerRef}>
  {/* 内容区域 */}
</div>
```

### 第 2 步：在每个可编辑 block 上添加 2 个属性

```tsx
<div
  data-block-index={index}    // block 的唯一索引（同一容器内不能重复）
  data-origin={msg.content}   // 原始内容字符串（必须与渲染内容一致）
>
  {msg.content}
</div>
```

> ⚠️ **`data-origin` 是最容易漏掉的关键属性**，缺少它该 block 不会激活 AI 优化（选中后无任何反应，不会静默出错）。

### 第 3 步：挂载 InlineEditor 组件

```tsx
import { InlineEditor } from '@inline-editor/core';
import '@inline-editor/core/style.css';

<InlineEditor
  targetRef={containerRef}
  onRequest={async (payload) => {
    // payload 包含选中内容、指令、位置信息等，详见下方 RequestPayload 说明
    const result = await callYourAI(payload);
    return result; // 返回优化后的字符串
  }}
  onReplace={({ blockIndex, newContent }) => {
    // 用返回的新内容替换对应 block 的数据
    setMessages(prev =>
      prev.map((msg, i) => i === blockIndex ? { ...msg, content: newContent } : msg)
    );
  }}
/>
```

---

## Props API

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `targetRef` | `RefObject<HTMLElement>` | ✅ | 监听选中事件的容器 ref |
| `onRequest` | `(payload: RequestPayload) => Promise<string>` | ✅ | AI 请求函数，返回优化后的文本 |
| `onReplace` | `(info: ReplaceInfo) => void` | ✅ | 回填回调，用于更新业务数据 |
| `onSave` | `() => void` | ❌ | 持久化回调，在 `onReplace` 之后触发 |
| `onError` | `(error: unknown) => void` | ❌ | 错误回调，AI 请求失败时触发 |
| `disabled` | `boolean` | ❌ | 禁用选中交互，流式输出进行中时传 `true` |
| `config` | `InlineEditorConfig` | ❌ | 局部配置，优先级高于 `configure()` 全局配置 |

### RequestPayload 类型

`onRequest` 接收一个完整的 payload 对象，包含定位和上下文信息：

```ts
interface RequestPayload {
  /** 用户选中的纯文本内容 */
  selectedText: string;
  /** 用户选中内容对应的原始 markdown 文本 */
  selectOriginText: string;
  /** 用户输入的优化指令 */
  instruction: string;
  /** 选中内容所在 block 的索引（对应 data-block-index） */
  blockIndex: number;
  /** 选中文字在 block 原始内容中的起始字符偏移（相对于 fullBlock，含） */
  blockStartOffset: number;
  /** 选中文字在 block 原始内容中的结束字符偏移（相对于 fullBlock，不含） */
  blockEndOffset: number;
  /**
   * 选中内容前后各 20 个字符与选中内容拼接的上下文片段
   * 取自原始内容，非渲染后文本，供后端辅助定位
   */
  selectNearText: string;
  /** 整个 block 的原始内容（data-origin 属性值） */
  fullBlock: string;
}
```

### ReplaceInfo 类型

```ts
interface ReplaceInfo {
  /** 被替换的 block 索引（对应 data-block-index） */
  blockIndex: number;
  /** 替换后的完整字符串 */
  newContent: string;
}
```

---

## 完整示例

### 普通文本

```tsx
import { useRef, useState } from 'react';
import { InlineEditor } from '@inline-editor/core';
import type { ReplaceInfo, RequestPayload } from '@inline-editor/core';
import '@inline-editor/core/style.css';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const initialMessages: Message[] = [
  { role: 'user', content: '帮我介绍一下 React Hooks' },
  { role: 'assistant', content: 'Hooks 是 React 16.8 引入的新特性，让你在函数组件中使用 state 和其他 React 特性。' },
];

export function ChatPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isStreaming, setIsStreaming] = useState(false);

  const handleReplace = ({ blockIndex, newContent }: ReplaceInfo) => {
    setMessages(prev =>
      prev.map((msg, i) => i === blockIndex ? { ...msg, content: newContent } : msg)
    );
  };

  return (
    <div>
      <div ref={containerRef}>
        {messages.map((msg, index) =>
          msg.role === 'user' ? (
            // user 消息：不参与 AI 优化，不加 data-origin
            <div key={index}>{msg.content}</div>
          ) : (
            // assistant 消息：参与 AI 优化，2 个属性缺一不可
            <div
              key={index}
              data-block-index={index}
              data-origin={msg.content}   // ⚠️ 必须与渲染内容一致
            >
              {msg.content}
            </div>
          )
        )}
      </div>

      {/* InlineEditor 挂一个即可，不需要每个 block 各挂一个 */}
      <InlineEditor
        targetRef={containerRef}
        disabled={isStreaming}
        onRequest={async (payload: RequestPayload) => {
          const res = await fetch('/api/ai/beautify', {
            method: 'POST',
            body: JSON.stringify(payload),
            headers: { 'Content-Type': 'application/json' },
          });
          const data = await res.json();
          return data.result;
        }}
        onReplace={handleReplace}
        onSave={() => console.log('已保存')}
        onError={(err) => console.error('AI 优化失败', err)}
      />
    </div>
  );
}
```

### Markdown 内容

如果内容是 Markdown，`data-origin` 挂原始 markdown 字符串，渲染交给 `ReactMarkdown`：

```tsx
import ReactMarkdown from 'react-markdown';

// assistant 消息
<div
  key={index}
  data-block-index={index}
  data-origin={msg.content}   // 原始 markdown 字符串
>
  <ReactMarkdown>{msg.content}</ReactMarkdown>
</div>
```

---

## 流式输出期间禁用选中

组件本身不感知流式状态，由业务层通过 `disabled` prop 控制：

```tsx
const [isStreaming, setIsStreaming] = useState(false);

// 开始流式输出时
setIsStreaming(true);

// 流式输出结束时
setIsStreaming(false);

<InlineEditor
  targetRef={containerRef}
  disabled={isStreaming}
  onRequest={...}
  onReplace={...}
/>
```

---

## 多区域同时使用

同一页面有多个独立区域都需要 AI 优化能力时，每个区域独立挂一个 `InlineEditor`，各自传自己的 `onReplace`，互不干扰。

```tsx
const refA = useRef<HTMLDivElement>(null);
const refB = useRef<HTMLDivElement>(null);

<div ref={refA}>
  {blocksA.map((block, index) => (
    <div key={index} data-block-index={index} data-origin={block.content}>
      {block.content}
    </div>
  ))}
</div>

<div ref={refB}>
  {blocksB.map((block, index) => (
    <div key={index} data-block-index={index} data-origin={block.content}>
      {block.content}
    </div>
  ))}
</div>

<InlineEditor targetRef={refA} onRequest={aiRequest} onReplace={handleReplaceA} />
<InlineEditor targetRef={refB} onRequest={aiRequest} onReplace={handleReplaceB} />
```

> `data-block-index` 只在同一个 `InlineEditor` 实例的作用域内有意义，不同实例之间完全隔离。

---

## 全局配置

通过 `configure()` 修改所有实例的默认行为，可被单个实例的 `config` prop 覆盖：

```ts
import { configure } from '@inline-editor/core';

configure({
  minSelectionLength: 5,       // 最小选中字数，默认 2
  nearTextLength: 50,          // selectNearText 前后各截取字符数，默认 20
  popoverOffset: 12,           // 弹窗距选区间距（px），默认 8
  previewTextMaxLength: 100,   // 弹窗预览文字最大截断长度，默认 80
  viewportBottomThreshold: 80, // 视口底部安全距离（px），默认 120
});
```

单个实例覆盖：

```tsx
<InlineEditor
  config={{ minSelectionLength: 1 }}
  // ...
/>
```

优先级：`config` prop > `configure()` 全局配置 > 内置默认值。

---

## 注意事项

### ✅ 必须做

| 事项 | 原因 |
|------|------|
| `data-origin` 的值必须与实际渲染内容完全一致 | 组件靠它定位原文做替换，值不对会导致替换错位 |
| `data-block-index` 在同一容器内必须唯一 | 重复会导致替换打到错误的 block |
| `onReplace` 里必须更新数据源 | 组件只计算新内容，不直接操作 DOM，更新数据是业务层的责任 |
| 流式输出时传 `disabled={true}` | 防止流式进行中触发选中，导致 `data-origin` 与渲染内容不一致 |

### ❌ 常见错误

```tsx
// ❌ 忘了挂 data-origin（该 block 不会激活，选中无反应）
<div data-block-index={index}>
  {msg.content}
</div>

// ❌ data-origin 的值和渲染内容不一致
<div data-origin={processedContent}>   {/* processedContent 经过了额外处理 */}
  {msg.content}
</div>

// ❌ onReplace 里没有更新数据
onReplace={({ blockIndex, newContent }) => {
  console.log(newContent); // 只打印，没有 setMessages，页面不会更新
}}

// ❌ 流式输出时没有禁用（可能导致选中时 data-origin 还是旧内容）
<InlineEditor targetRef={containerRef} onRequest={...} onReplace={...} />
// 应该传 disabled={isStreaming}
```
