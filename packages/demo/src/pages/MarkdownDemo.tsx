import { useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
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
    content: `React 是一个用于构建用户界面的 JavaScript 库，由 Facebook 开发并开源。它的核心概念包括：\n\n## 组件化\n## 虚拟 DOM\nReact 将 UI 拆分为**独立、可复用的组件**，每个组件管理自己的状态和渲染逻辑。组件可以是函数组件或类组件，推荐使用函数组件。\n\nReact 在内存中维护一个**虚拟 DOM 树**，通过 diff 算法计算最小变更，再批量更新真实 DOM，从而提升性能。\n\n## 单向数据流\n\n数据从父组件流向子组件，通过 \`props\` 传递，使数据流向清晰可预测。\n\n> 💡 这三个概念是理解 React 的基础，掌握它们能帮助你写出更清晰的代码。`,
  },
  { role: 'user', content: '那 Hooks 是什么？' },
  {
    role: 'assistant',
    content: `Hooks 是 React **16.8** 引入的新特性，让你在函数组件中使用 state 和其他 React 特性，无需编写 class 组件。\n\n## 常用 Hooks\n\n| Hook | 用途 |\n|------|------|\n| \`useState\` | 在函数组件中添加本地状态 |\n| \`useEffect\` | 处理副作用，如数据请求、订阅、手动操作 DOM |\n| \`useRef\` | 获取 DOM 引用或保存不触发重渲染的可变值 |\n| \`useCallback\` | 缓存函数引用，避免子组件不必要的重渲染 |\n| \`useMemo\` | 缓存计算结果，性能优化 |\n\n## 使用示例\n\n\`\`\`tsx\nfunction Counter() {\n  const [count, setCount] = useState(0);\n\n  useEffect(() => {\n    document.title = \`点击了 \${count} 次\`;\n  }, [count]);\n\n  return <button onClick={() => setCount(c => c + 1)}>点击 {count}</button>;\n}\n\`\`\``,
  },
]

async function mockRequest(payload: RequestPayload): Promise<string> {
  console.log('=== 请求 payload ===', payload)
  await new Promise((resolve) => setTimeout(resolve, 1000))
  return payload.instruction
}

export default function MarkdownDemo() {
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
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  p: ({ children }) => <p style={{ margin: '0 0 8px 0' }}>{children}</p>,
                  h1: ({ children }) => <h1 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 8px 0' }}>{children}</h1>,
                  h2: ({ children }) => <h2 style={{ fontSize: 15, fontWeight: 700, margin: '8px 0 6px 0' }}>{children}</h2>,
                  h3: ({ children }) => <h3 style={{ fontSize: 14, fontWeight: 600, margin: '8px 0 4px 0' }}>{children}</h3>,
                  pre: ({ children }) => (
                    <pre style={{ background: '#e5e7eb', borderRadius: 6, padding: '8px 12px', overflowX: 'auto', fontSize: 13, margin: '6px 0' }}>
                      {children}
                    </pre>
                  ),
                  code: ({ children, className }) => {
                    const isBlock = !!className
                    return isBlock
                      ? <code style={{ fontFamily: 'monospace' }}>{children}</code>
                      : <code style={{ background: '#e5e7eb', borderRadius: 3, padding: '1px 4px', fontSize: 13, fontFamily: 'monospace' }}>{children}</code>
                  },
                  table: ({ children }) => (
                    <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 13, margin: '6px 0' }}>{children}</table>
                  ),
                  th: ({ children }) => (
                    <th style={{ border: '1px solid #d1d5db', padding: '4px 8px', background: '#e5e7eb', textAlign: 'left' }}>{children}</th>
                  ),
                  td: ({ children }) => (
                    <td style={{ border: '1px solid #d1d5db', padding: '4px 8px' }}>{children}</td>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote style={{ borderLeft: '3px solid #6366f1', margin: '6px 0', paddingLeft: 12, color: '#6b7280' }}>{children}</blockquote>
                  ),
                  ul: ({ children }) => <ul style={{ paddingLeft: 20, margin: '4px 0' }}>{children}</ul>,
                  ol: ({ children }) => <ol style={{ paddingLeft: 20, margin: '4px 0' }}>{children}</ol>,
                  li: ({ children }) => <li style={{ margin: '2px 0' }}>{children}</li>,
                }}
              >
                {msg.content}
              </ReactMarkdown>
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
