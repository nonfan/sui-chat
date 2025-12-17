import { useCurrentAccount, useSuiClient, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import { useCallback, useState, useEffect } from 'react'
import { PACKAGE_ID, CLOCK_ID } from '../constants'
import type { UserProfile, FriendRequest } from '../types'

export function useFriends() {
  const client = useSuiClient()
  const account = useCurrentAccount()
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [profileChecked, setProfileChecked] = useState(false)
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([])
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([])
  const [loading, setLoading] = useState(false)

  // Create profile
  const createProfile = useCallback(async (nickname: string, avatarUrl: string = '') => {
    if (!account) throw new Error('钱包未连接')
    
    const tx = new Transaction()
    tx.moveCall({
      target: `${PACKAGE_ID}::chat::create_profile`,
      arguments: [
        tx.pure.vector('u8', Array.from(new TextEncoder().encode(nickname))),
        tx.pure.vector('u8', Array.from(new TextEncoder().encode(avatarUrl))),
      ],
    })

    const result = await signAndExecute({ transaction: tx })
    return result
  }, [account, signAndExecute])

  // Send friend request
  const sendFriendRequest = useCallback(async (toAddress: string, message: string = '') => {
    if (!account) throw new Error('钱包未连接')
    
    const tx = new Transaction()
    tx.moveCall({
      target: `${PACKAGE_ID}::chat::send_friend_request`,
      arguments: [
        tx.pure.address(toAddress),
        tx.pure.vector('u8', Array.from(new TextEncoder().encode(message))),
        tx.object(CLOCK_ID),
      ],
    })

    const result = await signAndExecute({ transaction: tx })
    return result
  }, [account, signAndExecute])

  // Accept friend request
  const acceptFriendRequest = useCallback(async (profileId: string, requestId: string) => {
    if (!account) throw new Error('钱包未连接')
    
    const tx = new Transaction()
    tx.moveCall({
      target: `${PACKAGE_ID}::chat::accept_friend_request`,
      arguments: [
        tx.object(profileId),
        tx.object(requestId),
      ],
    })

    const result = await signAndExecute({ transaction: tx })
    return result
  }, [account, signAndExecute])

  // Reject friend request
  const rejectFriendRequest = useCallback(async (requestId: string) => {
    if (!account) throw new Error('钱包未连接')
    
    const tx = new Transaction()
    tx.moveCall({
      target: `${PACKAGE_ID}::chat::reject_friend_request`,
      arguments: [
        tx.object(requestId),
      ],
    })

    const result = await signAndExecute({ transaction: tx })
    return result
  }, [account, signAndExecute])

  // Remove friend
  const removeFriend = useCallback(async (profileId: string, friendAddress: string) => {
    if (!account) throw new Error('钱包未连接')
    
    const tx = new Transaction()
    tx.moveCall({
      target: `${PACKAGE_ID}::chat::remove_friend`,
      arguments: [
        tx.object(profileId),
        tx.pure.address(friendAddress),
      ],
    })

    const result = await signAndExecute({ transaction: tx })
    return result
  }, [account, signAndExecute])


  // Fetch user profile
  const fetchProfile = useCallback(async () => {
    if (!account) return
    setLoading(true)
    
    try {
      const objects = await client.getOwnedObjects({
        owner: account.address,
        filter: { StructType: `${PACKAGE_ID}::chat::UserProfile` },
        options: { showContent: true },
      })

      if (objects.data.length > 0) {
        const obj = objects.data[0]
        if (obj.data?.content?.dataType === 'moveObject') {
          const fields = (obj.data.content as any).fields
          const myFriends = fields.friend_list || []
          
          // 查询 FriendAdded 事件获取双向好友关系
          // 我添加的好友（对方接受了我的请求）
          const friendAddedEvents = await client.queryEvents({
            query: { MoveEventType: `${PACKAGE_ID}::chat::FriendAdded` },
            limit: 100,
          })
          
          // 找出把我加为好友的人（我发送请求，对方接受）
          const addedMe = friendAddedEvents.data
            .filter((e: any) => e.parsedJson?.friend_addr === account.address)
            .map((e: any) => e.parsedJson?.user)
          
          // 合并好友列表（去重）
          const allFriends = [...new Set([...myFriends, ...addedMe])]
          
          setProfile({
            id: obj.data.objectId,
            owner: fields.owner,
            nickname: new TextDecoder().decode(new Uint8Array(fields.nickname)),
            avatarUrl: new TextDecoder().decode(new Uint8Array(fields.avatar_url || [])),
            friends: allFriends,
          })
        }
      } else {
        setProfile(null)
      }
      setProfileChecked(true)
    } catch (error) {
      console.error('获取资料失败:', error)
      setProfileChecked(true)
    } finally {
      setLoading(false)
    }
  }, [account, client])

  // Fetch friend requests (received)
  const fetchFriendRequests = useCallback(async () => {
    if (!account) return
    
    try {
      const objects = await client.getOwnedObjects({
        owner: account.address,
        filter: { StructType: `${PACKAGE_ID}::chat::FriendRequest` },
        options: { showContent: true },
      })

      const requests: FriendRequest[] = objects.data
        .filter((obj): obj is any => obj.data?.content?.dataType === 'moveObject')
        .map((obj: any) => {
          const fields = obj.data.content.fields
          return {
            id: obj.data.objectId,
            from: fields.from,
            to: fields.to,
            message: new TextDecoder().decode(new Uint8Array(fields.message || [])),
            timestamp: parseInt(fields.timestamp),
          }
        })

      setFriendRequests(requests)
    } catch (error) {
      console.error('获取好友请求失败:', error)
    }
  }, [account, client])

  // Fetch sent friend requests with status check
  const fetchSentRequests = useCallback(async () => {
    if (!account) return
    
    try {
      // 通过事件查询发出的好友请求
      const events = await client.queryEvents({
        query: { MoveEventType: `${PACKAGE_ID}::chat::FriendRequestSent` },
        limit: 50,
      })

      const sentByMe = events.data
        .filter((e: any) => e.parsedJson?.from === account.address)

      // 检查每个请求对象是否还存在（判断是否已被处理）
      const requestsWithStatus = await Promise.all(
        sentByMe.map(async (e: any) => {
          const requestId = e.parsedJson?.request_id || ''
          const to = e.parsedJson?.to || ''
          
          // 检查对象是否还存在
          let status: 'pending' | 'accepted' | 'rejected' = 'rejected' // 默认已处理
          try {
            const obj = await client.getObject({ id: requestId, options: { showContent: true } })
            if (obj.data) {
              status = 'pending' // 对象存在，说明还在等待
            }
          } catch {
            // 对象不存在，已被处理
          }
          
          return {
            id: requestId,
            from: e.parsedJson?.from || '',
            to,
            message: '',
            timestamp: 0,
            status,
          }
        })
      )

      // 只保留待处理的请求
      const pendingRequests = requestsWithStatus
        .filter(r => r.status === 'pending')
        .map(({ status, ...rest }) => rest)

      setSentRequests(pendingRequests)
    } catch (error) {
      console.error('获取已发送请求失败:', error)
    }
  }, [account, client])

  useEffect(() => {
    if (account) {
      fetchProfile()
      fetchFriendRequests()
      fetchSentRequests()
    }
  }, [account, fetchProfile, fetchFriendRequests, fetchSentRequests])

  return {
    profile,
    profileChecked,
    friendRequests,
    sentRequests,
    loading,
    createProfile,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    fetchProfile,
    fetchFriendRequests,
    fetchSentRequests,
  }
}
