import { useState, useEffect, useCallback } from 'react'
import { useCurrentAccount } from '@mysten/dapp-kit'
import { WalletConnect } from './components/WalletConnect'
import { ChatRoomList } from './components/ChatRoomList'
import { MessageList } from './components/MessageList'
import { MessageInput } from './components/MessageInput'
import { CreateRoomModal } from './components/CreateRoomModal'
import { FriendsPanel } from './components/FriendsPanel'
import { ContextMenu } from './components/ContextMenu'
import { useChat } from './hooks/useChat'
import { useFriends } from './hooks/useFriends'
import { useTheme } from './hooks/useTheme'

function App() {
  const account = useCurrentAccount()
  const { rooms, messages, loading, createRoom, sendMessage, leaveRoom, fetchRooms, fetchMessages } = useChat()
  const { 
    profile, friendRequests, sentRequests, createProfile, sendFriendRequest, 
    acceptFriendRequest, rejectFriendRequest, removeFriend, fetchProfile, fetchFriendRequests, fetchSentRequests 
  } = useFriends()
  const { theme, setPrimaryColor, setWallpaper } = useTheme()
  
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showAddFriend, setShowAddFriend] = useState(false)
  const [activeTab, setActiveTab] = useState<'chats' | 'friends'>('chats')
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)

  // 全局右键菜单（仅在聊天区域触发）
  const handleGlobalContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY })
  }, [])

  const handleSelectRoom = useCallback((roomId: string) => {
    setSelectedRoom(roomId)
    fetchMessages(roomId)
  }, [fetchMessages])

  const handleCreateRoom = useCallback(async (members: string[]) => {
    await createRoom(members)
    await fetchRooms()
  }, [createRoom, fetchRooms])

  const handleSendMessage = useCallback(async (content: string) => {
    if (!selectedRoom) return
    await sendMessage(selectedRoom, content)
    await fetchMessages(selectedRoom)
  }, [selectedRoom, sendMessage, fetchMessages])

  const handleCreateProfile = useCallback(async (nickname: string) => {
    await createProfile(nickname)
    await fetchProfile()
  }, [createProfile, fetchProfile])

  const handleSendFriendRequest = useCallback(async (address: string, message: string) => {
    await sendFriendRequest(address, message)
    await fetchSentRequests()
  }, [sendFriendRequest, fetchSentRequests])

  const handleAcceptRequest = useCallback(async (profileId: string, requestId: string) => {
    await acceptFriendRequest(profileId, requestId)
    await fetchProfile()
    await fetchFriendRequests()
  }, [acceptFriendRequest, fetchProfile, fetchFriendRequests])

  const handleRejectRequest = useCallback(async (requestId: string) => {
    await rejectFriendRequest(requestId)
    await fetchFriendRequests()
  }, [rejectFriendRequest, fetchFriendRequests])

  const handleLeaveRoom = useCallback(async (roomId: string) => {
    await leaveRoom(roomId)
    if (selectedRoom === roomId) setSelectedRoom(null)
    await fetchRooms()
  }, [leaveRoom, selectedRoom, fetchRooms])

  const handleRemoveFriend = useCallback(async (address: string) => {
    if (!profile) return
    await removeFriend(profile.id, address)
    await fetchProfile()
  }, [profile, removeFriend, fetchProfile])

  useEffect(() => {
    if (!selectedRoom) return
    const interval = setInterval(() => fetchMessages(selectedRoom), 5000)
    return () => clearInterval(interval)
  }, [selectedRoom, fetchMessages])

  if (!account) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0e1621' }} onContextMenu={handleGlobalContextMenu}>
        <div className="bg-[#17212b] rounded-xl p-8 max-w-xs w-full text-center">
          <div 
            className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
            style={{ backgroundColor: theme.primaryColor }}
          >
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-white mb-1">SuiChat</h1>
          <p className="text-gray-400 text-sm mb-6">Web3 去中心化聊天</p>
          <WalletConnect />
          <p className="text-gray-500 text-xs mt-5">右键打开设置菜单</p>
        </div>
        {contextMenu && (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            onClose={() => setContextMenu(null)}
            onSetColor={setPrimaryColor}
            onSetWallpaper={setWallpaper}
            currentColor={theme.primaryColor}
          />
        )}
      </div>
    )
  }

  return (
    <div className="h-screen flex">
      {/* Sidebar */}
      <div className="w-80 sidebar flex flex-col border-r border-[#232e3c]">
        {/* Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-[#232e3c]">
          <div className="flex items-center gap-2">
            <div 
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <span className="text-white font-medium">SuiChat</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCreateModal(true)}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#242f3d] transition"
              title="新建聊天"
            >
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <WalletConnect />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#232e3c]">
          <button
            onClick={() => setActiveTab('chats')}
            className={`flex-1 py-3 text-sm font-medium transition ${
              activeTab === 'chats' ? 'text-white border-b-2' : 'text-gray-400 hover:text-gray-300'
            }`}
            style={{ borderColor: activeTab === 'chats' ? theme.primaryColor : 'transparent' }}
          >
            聊天
          </button>
          <button
            onClick={() => setActiveTab('friends')}
            className={`flex-1 py-3 text-sm font-medium transition relative ${
              activeTab === 'friends' ? 'text-white border-b-2' : 'text-gray-400 hover:text-gray-300'
            }`}
            style={{ borderColor: activeTab === 'friends' ? theme.primaryColor : 'transparent' }}
          >
            好友
            {friendRequests.length > 0 && (
              <span className="absolute top-2 right-4 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] 
                rounded-full flex items-center justify-center px-1">
                {friendRequests.length}
              </span>
            )}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'chats' ? (
            <ChatRoomList
              rooms={rooms}
              selectedRoom={selectedRoom}
              onSelectRoom={handleSelectRoom}
              onLeaveRoom={handleLeaveRoom}
              primaryColor={theme.primaryColor}
            />
          ) : (
            <FriendsPanel
              profile={profile}
              friendRequests={friendRequests}
              sentRequests={sentRequests}
              showAddFriend={showAddFriend}
              onToggleAddFriend={() => setShowAddFriend(!showAddFriend)}
              onCreateProfile={handleCreateProfile}
              onSendRequest={handleSendFriendRequest}
              onAcceptRequest={handleAcceptRequest}
              onRejectRequest={handleRejectRequest}
              onRemoveFriend={handleRemoveFriend}
              onSelectFriend={() => setShowCreateModal(true)}
              primaryColor={theme.primaryColor}
            />
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div 
        className="flex-1 flex flex-col chat-area"
        onContextMenu={handleGlobalContextMenu}
        style={{
          backgroundImage: theme.chatWallpaper ? `url(${theme.chatWallpaper})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {selectedRoom ? (
          <>
            {/* Chat Header */}
            <div className="h-14 px-5 flex items-center justify-between bg-[#17212b] border-b border-[#232e3c]">
              <div>
                <p className="text-white font-medium">#{selectedRoom.slice(2, 10)}</p>
                <p className="text-xs text-gray-400">
                  {rooms.find(r => r.id === selectedRoom)?.members.length || 0} 位成员
                </p>
              </div>
              {loading && (
                <div className="flex items-center gap-2 text-xs" style={{ color: theme.primaryColor }}>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  同步中
                </div>
              )}
            </div>
            <MessageList messages={messages} primaryColor={theme.primaryColor} />
            <MessageInput onSend={handleSendMessage} primaryColor={theme.primaryColor} />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="w-20 h-20 mb-4 bg-[#232e3c] rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} 
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-gray-400 font-medium">选择聊天室开始对话</p>
            <p className="text-gray-500 text-sm mt-1">右键打开设置菜单</p>
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateRoomModal
        isOpen={showCreateModal}
        friends={profile?.friends || []}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateRoom}
        primaryColor={theme.primaryColor}
      />

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onSetColor={setPrimaryColor}
          onSetWallpaper={setWallpaper}
          currentColor={theme.primaryColor}
        />
      )}
    </div>
  )
}

export default App
