import { useRef, useState } from 'react'
import { InlineEditor } from '@inline-editor/core'
import type { ReplaceInfo, RequestPayload } from '@inline-editor/core'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const INITIAL_MESSAGES: Message[] = [
  { role: 'user', content: '帮我介绍一下 React 的核心概念' },
  {
    role: 'assistant',
    content: `React 是一个用于构建用户界面的 JavaScript 库，由 Facebook 开发并开源。它的核心概念包括：\n\n组件化\nReact 将 UI 拆分为独立、可复用的组件，每个组件管理自己的状态和渲染逻辑。组件可以是函数组件或类组件，推荐使用函数组件。\n\n虚拟 DOM\nReact 在内存中维护一个虚拟 DOM 树，通过 diff 算法计算最小变更，再批量更新真实 DOM，从而提升性能。\n\n单向数据流\n数据从父组件流向子组件，通过 props 传递，使数据流向清晰可预测。`,
  },
  { role: 'user', content: '那 Hooks 是什么？' },
  {
    role: 'assistant',
    content: `Hooks 是 React 16.8 引入的新特性，让你在函数组件中使用 state 和其他 React 特性，无需编写 class 组件。\n\n常用 Hooks 包括：useState 用于在函数组件中添加本地状态；useEffect 用于处理副作用，如数据请求、订阅、手动操作 DOM；useRef 用于获取 DOM 引用或保存不触发重渲染的可变值；useCallback 用于缓存函数引用，避免子组件不必要的重渲染；useMemo 用于缓存计算结果，进行性能优化。`,
  },
]

async function mockRequest(payload: RequestPayload): Promise<string> {
  console.log('=== 请求 payload ===', payload)
  await new Promise((resolve) => setTimeout(resolve, 1000))
  // Demo 中直接返回指令内容作为替换结果
  return payload.instruction
}

export default function PlainDemo() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES)
  const [lastError, setLastError] = useState<string | null>(null)

  const handleReplace = ({ blockIndex, newContent }: ReplaceInfo) => {
    setMessages((prev) =>
      prev.map((msg, i) => (i === blockIndex ? { ...msg, content: newContent } : msg))
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {lastError && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: 14 }}>
          ⚠️ {lastError}
          <button onClick={() => setLastError(null)} style={{ marginLeft: 12, background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', fontSize: 13 }}>
            关闭
          </button>
        </div>
      )}

      <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {messages.map((msg, index) =>
          msg.role === 'user' ? (
            <div
              key={index}
              style={{ alignSelf: 'flex-end', maxWidth: '85%', background: '#6366f1', color: '#fff', borderRadius: '16px 16px 4px 16px', padding: '12px 16px', fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
            >
              {msg.content}
            </div>
          ) : (
            <div
              key={index}
              data-block-index={index}
              data-origin={msg.content}
              style={{ alignSelf: 'flex-start', maxWidth: '85%', background: '#f3f4f6', color: '#1f2937', borderRadius: '16px 16px 16px 4px', padding: '12px 16px', fontSize: 14, lineHeight: 1.7, wordBreak: 'break-word' }}
            >
              {msg.content.split(/\n+/).filter(Boolean).map((line, i) => (
                <p key={i} style={{ margin: '0 0 8px 0', whiteSpace: 'pre-wrap' }}>{line}</p>
              ))}
            </div>
          )
        )}
      </div>

      <InlineEditor
        targetRef={containerRef}
        onRequest={mockRequest}
        onReplace={handleReplace}
        onSave={() => console.log('已保存')}
        onError={(err) => setLastError(String(err))}
      />
    </div>
  )
}
