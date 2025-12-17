import { useCurrentAccount, useSuiClient, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import { useCallback, useState, useEffect } from 'react'
import { PACKAGE_ID, CLOCK_ID } from '../constants'
import type { ChatRoom, Message } from '../types'

export function useChat() {
  const client = useSuiClient()
  const account = useCurrentAccount()
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction()
  const [rooms, setRooms] = useState<ChatRoom[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  // Create a new chat room
  const createRoom = useCallback(async (members: string[]) => {
    if (!account) throw new Error('Wallet not connected')
    
    const tx = new Transaction()
    tx.moveCall({
      target: `${PACKAGE_ID}::chat::create_room`,
      arguments: [
        tx.pure.vector('address', members),
        tx.object(CLOCK_ID),
      ],
    })

    const result = await signAndExecute({ transaction: tx })
    return result
  }, [account, signAndExecute])

  // Send a message
  const sendMessage = useCallback(async (roomId: string, content: string) => {
    if (!account) throw new Error('Wallet not connected')

    const tx = new Transaction()
    tx.moveCall({
      target: `${PACKAGE_ID}::chat::send_message`,
      arguments: [
        tx.object(roomId),
        tx.pure.vector('u8', Array.from(new TextEncoder().encode(content))),
        tx.pure.vector('u8', []), // content_uri empty for now
        tx.object(CLOCK_ID),
      ],
    })

    const result = await signAndExecute({ transaction: tx })
    return result
  }, [account, signAndExecute])


  // Fetch rooms for current user
  const fetchRooms = useCallback(async () => {
    if (!account) return
    setLoading(true)
    
    try {
      const objects = await client.getOwnedObjects({
        owner: account.address,
        filter: { StructType: `${PACKAGE_ID}::chat::ChatRoom` },
        options: { showContent: true },
      })

      // Also fetch shared rooms where user is a member
      const events = await client.queryEvents({
        query: { MoveEventType: `${PACKAGE_ID}::chat::RoomCreated` },
        limit: 50,
      })

      const roomIds = events.data.map((e: any) => e.parsedJson?.room_id).filter(Boolean)
      const roomObjects = await Promise.all(
        roomIds.map((id: string) => 
          client.getObject({ id, options: { showContent: true } }).catch(() => null)
        )
      )

      const parsedRooms: ChatRoom[] = roomObjects
        .filter((obj): obj is NonNullable<typeof obj> => obj?.data?.content?.dataType === 'moveObject')
        .map((obj: any) => {
          const fields = obj.data.content.fields
          return {
            id: obj.data.objectId,
            creator: fields.creator,
            members: fields.members,
            messageCount: parseInt(fields.message_count),
            createdAt: parseInt(fields.created_at),
          }
        })
        .filter(room => room.members.includes(account.address))

      setRooms(parsedRooms)
    } catch (error) {
      console.error('Failed to fetch rooms:', error)
    } finally {
      setLoading(false)
    }
  }, [account, client])

  // Fetch messages for a room
  const fetchMessages = useCallback(async (roomId: string) => {
    setLoading(true)
    
    try {
      const events = await client.queryEvents({
        query: { MoveEventType: `${PACKAGE_ID}::chat::MessageSent` },
        limit: 100,
      })

      const messageIds = events.data
        .filter((e: any) => e.parsedJson?.room_id === roomId)
        .map((e: any) => e.parsedJson?.message_id)
        .filter(Boolean)

      const messageObjects = await Promise.all(
        messageIds.map((id: string) =>
          client.getObject({ id, options: { showContent: true } }).catch(() => null)
        )
      )

      const parsedMessages: Message[] = messageObjects
        .filter((obj): obj is NonNullable<typeof obj> => obj?.data?.content?.dataType === 'moveObject')
        .map((obj: any) => {
          const fields = obj.data.content.fields
          return {
            id: obj.data.objectId,
            roomId: fields.room_id,
            sender: fields.sender,
            content: new TextDecoder().decode(new Uint8Array(fields.content)),
            contentUri: new TextDecoder().decode(new Uint8Array(fields.content_uri || [])),
            timestamp: parseInt(fields.timestamp),
          }
        })
        .sort((a, b) => a.timestamp - b.timestamp)

      setMessages(parsedMessages)
    } catch (error) {
      console.error('Failed to fetch messages:', error)
    } finally {
      setLoading(false)
    }
  }, [client])

  // Leave a chat room
  const leaveRoom = useCallback(async (roomId: string) => {
    if (!account) throw new Error('Wallet not connected')

    const tx = new Transaction()
    tx.moveCall({
      target: `${PACKAGE_ID}::chat::leave_room`,
      arguments: [tx.object(roomId)],
    })

    await signAndExecute({ transaction: tx })
  }, [account, signAndExecute])

  // Poll for new messages
  useEffect(() => {
    if (!account) return
    fetchRooms()
  }, [account, fetchRooms])

  return {
    rooms,
    messages,
    loading,
    createRoom,
    sendMessage,
    leaveRoom,
    fetchRooms,
    fetchMessages,
  }
}
