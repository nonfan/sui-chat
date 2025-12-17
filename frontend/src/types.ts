export interface UserProfile {
  id: string
  owner: string
  nickname: string
  avatarUrl: string
  friends: string[]
}

export interface FriendRequest {
  id: string
  from: string
  to: string
  message: string
  timestamp: number
}

export interface SentRequest {
  id: string
  to: string
  status: 'pending' | 'accepted' | 'rejected'
  timestamp: number
}

export interface ChatRoom {
  id: string
  creator: string
  members: string[]
  messageCount: number
  createdAt: number
}

export interface Message {
  id: string
  roomId: string
  sender: string
  content: string
  contentUri: string
  timestamp: number
}
