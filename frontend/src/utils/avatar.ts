// 根据钱包地址生成固定的卡通头像 URL
// 使用 DiceBear API，同一地址始终生成相同头像

export function getAvatarUrl(address: string, size: number = 40): string {
  // 使用 adventurer 风格的卡通头像
  // 其他可选风格: avataaars, bottts, fun-emoji, lorelei, notionists, pixel-art
  const style = 'adventurer'
  // 用地址作为 seed，确保同一地址生成相同头像
  const seed = address.toLowerCase()
  return `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}&size=${size}`
}

// 头像组件的 props
export interface AvatarProps {
  address: string
  size?: number
  className?: string
}
