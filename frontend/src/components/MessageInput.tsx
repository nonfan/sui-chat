import { useState } from 'react'

interface Props {
  onSend: (content: string) => Promise<void>
  disabled?: boolean
  primaryColor: string
}

export function MessageInput({ onSend, disabled, primaryColor }: Props) {
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || sending) return

    setSending(true)
    try {
      await onSend(content.trim())
      setContent('')
    } catch (error) {
      console.error('发送失败:', error)
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="input-area p-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="输入消息..."
          disabled={disabled || sending}
          className="flex-1 px-4 py-2.5 bg-[#242f3d] text-white rounded-lg 
            focus:outline-none focus:ring-1 placeholder-gray-500
            disabled:opacity-50 text-sm"
          style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
        />
        <button
          type="submit"
          disabled={disabled || sending || !content.trim()}
          className="px-5 py-2.5 text-white rounded-lg disabled:opacity-50 
            transition hover:brightness-110 flex items-center gap-2 text-sm"
          style={{ backgroundColor: primaryColor }}
        >
          {sending ? (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          )}
        </button>
      </div>
    </form>
  )
}
