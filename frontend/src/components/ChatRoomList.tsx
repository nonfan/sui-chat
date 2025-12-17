import { useState } from 'react'
import { ItemContextMenu } from './ItemContextMenu'
import type { ChatRoom } from '../types'

interface Props {
  rooms: ChatRoom[]
  selectedRoom: string | null
  onSelectRoom: (roomId: string) => void
  onLeaveRoom: (roomId: string) => void
  primaryColor: string
}

export function ChatRoomList({ rooms, selectedRoom, onSelectRoom, onLeaveRoom, primaryColor }: Props) {
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; roomId: string } | null>(null)

  const handleContextMenu = (e: React.MouseEvent, roomId: string) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenu({ x: e.clientX, y: e.clientY, roomId })
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pt-2">
        {rooms.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-gray-500 text-sm">暂无聊天室</p>
          </div>
        ) : (
          <div className="px-2">
            {rooms.map((room) => (
              <div
                key={room.id}
                onClick={() => onSelectRoom(room.id)}
                onContextMenu={(e) => handleContextMenu(e, room.id)}
                className={`p-3 cursor-pointer rounded-lg mb-1 transition ${
                  selectedRoom === room.id 
                    ? 'text-white' 
                    : 'hover:bg-[#202b36] text-gray-300'
                }`}
                style={{ backgroundColor: selectedRoom === room.id ? primaryColor : undefined }}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    selectedRoom === room.id ? 'bg-white/20' : 'bg-[#242f3d]'
                  }`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
                        d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">#{room.id.slice(2, 8)}</p>
                    <p className={`text-xs ${selectedRoom === room.id ? 'text-white/70' : 'text-gray-500'}`}>
                      {room.members.length} 人 · {room.messageCount} 条消息
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {contextMenu && (
        <ItemContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          type="room"
          onClose={() => setContextMenu(null)}
          onLeaveRoom={() => onLeaveRoom(contextMenu.roomId)}
        />
      )}
    </div>
  )
}
