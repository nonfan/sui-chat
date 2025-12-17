import { useEffect, useRef } from 'react'

interface Props {
  x: number
  y: number
  type: 'room' | 'friend'
  onClose: () => void
  onLeaveRoom?: () => void
  onRemoveFriend?: () => void
}

export function ItemContextMenu({ x, y, type, onClose, onLeaveRoom, onRemoveFriend }: Props) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect()
      if (rect.right > window.innerWidth) {
        menuRef.current.style.left = `${window.innerWidth - rect.width - 10}px`
      }
      if (rect.bottom > window.innerHeight) {
        menuRef.current.style.top = `${window.innerHeight - rect.height - 10}px`
      }
    }
  }, [x, y])

  return (
    <>
      <div className="fixed inset-0 z-[100]" onClick={onClose} />
      <div
        ref={menuRef}
        className="fixed z-[101] bg-[#17212b] rounded-lg shadow-xl border border-[#232e3c] py-1 min-w-[140px] animate-in"
        style={{ left: x, top: y }}
      >
        {type === 'room' && (
          <button
            onClick={() => { onLeaveRoom?.(); onClose() }}
            className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:bg-[#242f3d] flex items-center gap-3"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            退出聊天室
          </button>
        )}
        {type === 'friend' && (
          <button
            onClick={() => { onRemoveFriend?.(); onClose() }}
            className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:bg-[#242f3d] flex items-center gap-3"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6" />
            </svg>
            删除好友
          </button>
        )}
      </div>
    </>
  )
}
