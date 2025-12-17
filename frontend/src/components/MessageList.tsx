import { useCurrentAccount } from '@mysten/dapp-kit'
import { useEffect, useState } from 'react'
import { useProfiles } from '../hooks/useProfiles'
import { getAvatarUrl } from '../utils/avatar'
import type { Message } from '../types'

interface Props {
  messages: Message[]
  primaryColor: string
}

export function MessageList({ messages, primaryColor }: Props) {
  const account = useCurrentAccount()
  const { getNicknames } = useProfiles()
  const [nicknames, setNicknames] = useState<Record<string, string>>({})

  useEffect(() => {
    const senders = [...new Set(messages.map(m => m.sender))]
    if (senders.length > 0) {
      getNicknames(senders).then(setNicknames)
    }
  }, [messages, getNicknames])

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <p className="text-gray-500">暂无消息</p>
        <p className="text-gray-600 text-sm mt-1">发送第一条消息开始聊天</p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-2">
      {messages.map((message) => {
        const isOwn = account?.address === message.sender
        const senderNickname = nicknames[message.sender] || `用户${message.sender.slice(2, 6).toUpperCase()}`
        
        return (
          <div
            key={message.id}
            className={`flex ${isOwn ? 'justify-end' : 'justify-start'} message-bubble`}
          >
            <div className={`flex items-end gap-2 max-w-[70%] ${isOwn ? 'flex-row-reverse' : ''}`}>
              {!isOwn && (
                <img 
                  src={getAvatarUrl(message.sender, 32)} 
                  alt=""
                  className="w-8 h-8 rounded-full flex-shrink-0"
                />
              )}
              <div>
                {!isOwn && (
                  <p className="text-xs mb-1 ml-1" style={{ color: primaryColor }}>
                    {senderNickname}
                  </p>
                )}
                <div
                  className={`px-3 py-2 rounded-xl text-sm ${
                    isOwn ? 'rounded-br-sm' : 'rounded-bl-sm msg-other'
                  }`}
                  style={isOwn ? { backgroundColor: primaryColor, color: 'white' } : undefined}
                >
                  <p className="break-words leading-relaxed">{message.content}</p>
                </div>
                <p className={`text-[10px] mt-0.5 ${isOwn ? 'text-right mr-1' : 'ml-1'} text-gray-500`}>
                  {new Date(message.timestamp).toLocaleTimeString('zh-CN', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
