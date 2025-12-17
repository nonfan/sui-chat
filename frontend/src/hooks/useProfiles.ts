import { useSuiClient } from '@mysten/dapp-kit'
import { useCallback, useState } from 'react'
import { PACKAGE_ID } from '../constants'

// 缓存昵称
const nicknameCache: Record<string, string> = {}

export function useProfiles() {
  const client = useSuiClient()
  const [loading, setLoading] = useState(false)

  // 获取单个用户的昵称
  const getNickname = useCallback(async (address: string): Promise<string> => {
    // 检查缓存
    if (nicknameCache[address]) {
      return nicknameCache[address]
    }

    try {
      const objects = await client.getOwnedObjects({
        owner: address,
        filter: { StructType: `${PACKAGE_ID}::chat::UserProfile` },
        options: { showContent: true },
      })

      if (objects.data.length > 0) {
        const obj = objects.data[0]
        if (obj.data?.content?.dataType === 'moveObject') {
          const fields = (obj.data.content as any).fields
          const nickname = new TextDecoder().decode(new Uint8Array(fields.nickname))
          nicknameCache[address] = nickname
          return nickname
        }
      }
    } catch (error) {
      console.error('获取昵称失败:', error)
    }

    // 默认昵称
    const defaultNickname = `用户${address.slice(2, 6).toUpperCase()}`
    nicknameCache[address] = defaultNickname
    return defaultNickname
  }, [client])

  // 批量获取昵称
  const getNicknames = useCallback(async (addresses: string[]): Promise<Record<string, string>> => {
    setLoading(true)
    const result: Record<string, string> = {}
    
    await Promise.all(
      addresses.map(async (addr) => {
        result[addr] = await getNickname(addr)
      })
    )
    
    setLoading(false)
    return result
  }, [getNickname])

  return {
    getNickname,
    getNicknames,
    loading,
  }
}
