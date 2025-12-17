import { useState } from 'react'
import { getAvatarUrl } from '../utils/avatar'

interface Props {
  isOpen: boolean
  friends: string[]
  onClose: () => void
  onCreate: (members: string[]) => Promise<void>
  primaryColor: string
}

export function CreateRoomModal({ isOpen, friends, onClose, onCreate, primaryColor }: Props) {
  const [memberInput, setMemberInput] = useState('')
  const [selectedFriends, setSelectedFriends] = useState<string[]>([])
  const [creating, setCreating] = useState(false)
  const [tab, setTab] = useState<'friends' | 'address'>('friends')

  if (!isOpen) return null

  const toggleFriend = (address: string) => {
    setSelectedFriends(prev => 
      prev.includes(address) ? prev.filter(a => a !== address) : [...prev, address]
    )
  }

  const handleCreate = async () => {
    setCreating(true)
    try {
      const members = tab === 'friends' 
        ? selectedFriends 
        : memberInput.split(',').map(m => m.trim()).filter(m => m.startsWith('0x'))
      await onCreate(members)
      setMemberInput(''); setSelectedFriends([]); onClose()
    } catch (error: any) {
      alert(`创建失败: ${error?.message || '未知错误'}`)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-[#17212b] rounded-xl p-5 w-full max-w-sm">
        <h2 className="text-lg font-semibold text-white mb-4">创建聊天室</h2>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setTab('friends')}
            className={`flex-1 py-2 rounded-lg text-sm transition ${
              tab === 'friends' ? 'text-white' : 'bg-[#242f3d] text-gray-400'
            }`}
            style={tab === 'friends' ? { backgroundColor: primaryColor } : undefined}
          >
            从好友选择
          </button>
          <button
            onClick={() => setTab('address')}
            className={`flex-1 py-2 rounded-lg text-sm transition ${
              tab === 'address' ? 'text-white' : 'bg-[#242f3d] text-gray-400'
            }`}
            style={tab === 'address' ? { backgroundColor: primaryColor } : undefined}
          >
            输入地址
          </button>
        </div>
        
        <div className="mb-4">
          {tab === 'friends' ? (
            friends.length === 0 ? (
              <p className="text-center py-6 text-gray-500 text-sm">暂无好友</p>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-1">
                {friends.map((friend) => (
                  <label
                    key={friend}
                    className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition ${
                      selectedFriends.includes(friend) ? 'bg-[#242f3d]' : 'hover:bg-[#1e2a36]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedFriends.includes(friend)}
                      onChange={() => toggleFriend(friend)}
                      className="w-4 h-4 rounded"
                      style={{ accentColor: primaryColor }}
                    />
                    <img src={getAvatarUrl(friend, 32)} alt="" className="w-8 h-8 rounded-full" />
                    <span className="text-sm text-gray-300 truncate">{friend.slice(0, 10)}...{friend.slice(-6)}</span>
                  </label>
                ))}
              </div>
            )
          ) : (
            <textarea
              value={memberInput}
              onChange={(e) => setMemberInput(e.target.value)}
              placeholder="输入钱包地址，多个用逗号分隔"
              className="w-full px-3 py-2.5 bg-[#242f3d] text-white rounded-lg text-sm resize-none focus:outline-none"
              rows={3}
            />
          )}
        </div>
        
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2.5 text-gray-400 hover:text-white rounded-lg text-sm">
            取消
          </button>
          <button
            onClick={handleCreate}
            disabled={creating}
            className="flex-1 py-2.5 text-white rounded-lg text-sm disabled:opacity-50 hover:brightness-110"
            style={{ backgroundColor: primaryColor }}
          >
            {creating ? '创建中...' : '创建'}
          </button>
        </div>
      </div>
    </div>
  )
}
