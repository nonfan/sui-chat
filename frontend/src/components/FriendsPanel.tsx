import { useState, useEffect } from 'react'
import { useCurrentAccount } from '@mysten/dapp-kit'
import { useProfiles } from '../hooks/useProfiles'
import { getAvatarUrl } from '../utils/avatar'
import { ItemContextMenu } from './ItemContextMenu'
import type { UserProfile, FriendRequest } from '../types'

interface Props {
  profile: UserProfile | null
  friendRequests: FriendRequest[]
  sentRequests: FriendRequest[]
  showAddFriend: boolean
  onToggleAddFriend: () => void
  onCreateProfile: (nickname: string) => Promise<void>
  onSendRequest: (address: string, message: string) => Promise<void>
  onAcceptRequest: (profileId: string, requestId: string) => Promise<void>
  onRejectRequest: (requestId: string) => Promise<void>
  onRemoveFriend: (address: string) => Promise<void>
  onSelectFriend: (address: string) => void
  primaryColor: string
}

function generateNickname(address: string): string {
  return `用户${address.slice(2, 6).toUpperCase()}`
}

export function FriendsPanel({
  profile, friendRequests, sentRequests, showAddFriend, onToggleAddFriend,
  onCreateProfile, onSendRequest, onAcceptRequest, onRejectRequest, onRemoveFriend, onSelectFriend,
  primaryColor
}: Props) {
  const account = useCurrentAccount()
  const { getNicknames } = useProfiles()
  const [showEditProfile, setShowEditProfile] = useState(false)
  const [newFriendAddress, setNewFriendAddress] = useState('')
  const [requestMessage, setRequestMessage] = useState('')
  const [nickname, setNickname] = useState('')
  const [loading, setLoading] = useState(false)
  const [friendNicknames, setFriendNicknames] = useState<Record<string, string>>({})
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; address: string } | null>(null)

  const handleFriendContextMenu = (e: React.MouseEvent, address: string) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenu({ x: e.clientX, y: e.clientY, address })
  }

  const displayNickname = profile?.nickname || (account ? generateNickname(account.address) : '未知')
  const friends = profile?.friends || []

  useEffect(() => {
    const addresses = [...friends, ...friendRequests.map(r => r.from), ...sentRequests.map(r => r.to)]
    if (addresses.length > 0) {
      getNicknames([...new Set(addresses)]).then(setFriendNicknames)
    }
  }, [friends, friendRequests, sentRequests, getNicknames])

  const handleSendRequest = async () => {
    if (!newFriendAddress.trim() || !newFriendAddress.startsWith('0x')) return
    const targetAddress = newFriendAddress.trim().toLowerCase()
    if (account && targetAddress === account.address.toLowerCase()) {
      alert('不能添加自己为好友'); return
    }
    if (friends.some(f => f.toLowerCase() === targetAddress)) {
      alert('该用户已经是你的好友'); return
    }
    setLoading(true)
    try {
      await onSendRequest(newFriendAddress.trim(), requestMessage)
      setNewFriendAddress(''); setRequestMessage(''); onToggleAddFriend()
    } finally { setLoading(false) }
  }

  const handleSaveProfile = async () => {
    if (!nickname.trim()) return
    setLoading(true)
    try {
      await onCreateProfile(nickname.trim())
      setShowEditProfile(false); setNickname('')
    } finally { setLoading(false) }
  }

  return (
    <div className="flex flex-col h-full text-gray-300">
      {/* Profile */}
      <div className="p-3">
        <div className="flex items-center gap-3 p-3 bg-[#202b36] rounded-lg mb-3">
          <img src={account ? getAvatarUrl(account.address, 40) : ''} alt="" className="w-10 h-10 rounded-full" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium text-white text-sm truncate">{displayNickname}</p>
              <button
                onClick={() => { setNickname(profile?.nickname || ''); setShowEditProfile(!showEditProfile) }}
                className={`text-gray-400 hover:text-white ${!profile ? 'text-orange-400 animate-pulse' : ''}`}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
            </div>
            <p className="text-xs text-gray-500">{friends.length} 位好友</p>
          </div>
        </div>

        {showEditProfile && (
          <div className="mb-3 p-3 bg-[#202b36] rounded-lg">
            <input
              type="text" value={nickname} onChange={(e) => setNickname(e.target.value)}
              placeholder="输入昵称"
              className="w-full px-3 py-2 bg-[#242f3d] text-white rounded text-sm mb-2 focus:outline-none"
            />
            <div className="flex gap-2">
              <button onClick={() => setShowEditProfile(false)} className="flex-1 py-1.5 text-gray-400 text-xs hover:text-white">取消</button>
              <button onClick={handleSaveProfile} disabled={loading} className="flex-1 py-1.5 text-white text-xs rounded" style={{ backgroundColor: primaryColor }}>
                {loading ? '...' : '保存'}
              </button>
            </div>
          </div>
        )}

      </div>

      {showAddFriend && (
        <div className="px-3 pb-3">
          <div className="p-3 bg-[#202b36] rounded-lg">
            <input
              type="text" value={newFriendAddress} onChange={(e) => setNewFriendAddress(e.target.value)}
              placeholder="钱包地址 (0x...)"
              className="w-full px-3 py-2 bg-[#242f3d] text-white rounded text-sm mb-2 focus:outline-none"
            />
            <input
              type="text" value={requestMessage} onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="附言（可选）"
              className="w-full px-3 py-2 bg-[#242f3d] text-white rounded text-sm mb-2 focus:outline-none"
            />
            <div className="flex gap-2">
              <button onClick={onToggleAddFriend} className="flex-1 py-1.5 text-gray-400 text-xs">取消</button>
              <button onClick={handleSendRequest} disabled={loading} className="flex-1 py-1.5 text-white text-xs rounded" style={{ backgroundColor: primaryColor }}>
                {loading ? '...' : '发送'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Friend Requests */}
      {friendRequests.length > 0 && (
        <div className="px-3 pb-2">
          <p className="text-[10px] text-gray-500 uppercase mb-2 px-1">好友请求 ({friendRequests.length})</p>
          {friendRequests.map((req) => (
            <div key={req.id} className="bg-[#202b36] rounded-lg p-2.5 mb-1">
              <div className="flex items-center gap-2 mb-2">
                <img src={getAvatarUrl(req.from, 28)} alt="" className="w-7 h-7 rounded-full" />
                <p className="text-sm text-white truncate flex-1">{friendNicknames[req.from] || generateNickname(req.from)}</p>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => profile && onAcceptRequest(profile.id, req.id)}
                  disabled={!profile}
                  className="flex-1 py-1.5 text-white rounded text-xs disabled:opacity-50"
                  style={{ backgroundColor: '#22c55e' }}
                >接受</button>
                <button onClick={() => onRejectRequest(req.id)} className="flex-1 py-1.5 bg-[#242f3d] text-gray-300 rounded text-xs">拒绝</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Friends List */}
      <div className="flex-1 overflow-y-auto px-3">
        <div className="flex items-center justify-between mb-2 px-1">
          <p className="text-[10px] text-gray-500 uppercase">好友列表</p>
          <button
            onClick={onToggleAddFriend}
            className="w-5 h-5 rounded flex items-center justify-center hover:bg-[#242f3d] transition"
            title="添加好友"
          >
            <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
        {friends.length === 0 ? (
          <p className="text-center text-gray-500 text-sm py-4">暂无好友</p>
        ) : (
          friends.map((addr) => (
            <div
              key={addr}
              onClick={() => onSelectFriend(addr)}
              onContextMenu={(e) => handleFriendContextMenu(e, addr)}
              className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer hover:bg-[#202b36] mb-1"
            >
              <img src={getAvatarUrl(addr, 36)} alt="" className="w-9 h-9 rounded-full" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{friendNicknames[addr] || generateNickname(addr)}</p>
                <p className="text-xs text-gray-500 truncate">{addr.slice(0, 8)}...{addr.slice(-4)}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {contextMenu && (
        <ItemContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          type="friend"
          onClose={() => setContextMenu(null)}
          onRemoveFriend={() => onRemoveFriend(contextMenu.address)}
        />
      )}
    </div>
  )
}
