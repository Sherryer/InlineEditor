import { useState } from 'react'
import PlainDemo from './pages/PlainDemo'
import MarkdownDemo from './pages/MarkdownDemo'

type Mode = 'plain' | 'markdown'

export default function App() {
  const [mode, setMode] = useState<Mode>('plain')

  return (
    <div style={{ maxWidth: 720, margin: '40px auto', padding: '0 24px', fontFamily: 'system-ui, sans-serif' }}>
      <h2 style={{ marginBottom: 8, fontSize: 20, fontWeight: 600 }}>
        ✨ InlineEditor 演示
      </h2>
      <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 16 }}>
        选中下方内容中的任意文字，输入指令（如"改得更简洁"、"翻译成英文"），查看效果。
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {(['plain', 'markdown'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              padding: '5px 16px',
              borderRadius: 20,
              border: '1px solid',
              borderColor: mode === m ? '#6366f1' : '#d1d5db',
              background: mode === m ? '#6366f1' : '#fff',
              color: mode === m ? '#fff' : '#6b7280',
              fontSize: 13,
              cursor: 'pointer',
              fontWeight: mode === m ? 600 : 400,
              transition: 'all 0.15s',
            }}
          >
            {m === 'plain' ? '普通文字' : 'Markdown'}
          </button>
        ))}
      </div>

      {mode === 'plain' ? <PlainDemo /> : <MarkdownDemo />}
    </div>
  )
}
