import { ConnectButton, useCurrentAccount, useDisconnectWallet } from '@mysten/dapp-kit'
import { useState } from 'react'
import { getAvatarUrl } from '../utils/avatar'

export function WalletConnect() {
  const account = useCurrentAccount()
  const { mutate: disconnect } = useDisconnectWallet()
  const [showMenu, setShowMenu] = useState(false)

  if (!account) {
    return (
      <div className="connect-btn-wrapper">
        <ConnectButton connectText="连接钱包" />
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-3 py-1.5 bg-[#242f3d] rounded-lg hover:bg-[#2a3744] transition"
      >
        <img src={getAvatarUrl(account.address, 24)} alt="" className="w-6 h-6 rounded-full" />
        <span className="text-sm text-gray-300">{account.address.slice(0, 6)}...{account.address.slice(-4)}</span>
        <svg className={`w-3 h-3 text-gray-400 transition ${showMenu ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {showMenu && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
          <div className="absolute right-0 top-full mt-1 w-44 bg-[#17212b] rounded-lg shadow-xl border border-[#232e3c] py-1 z-20 animate-in">
            <div className="px-3 py-2 border-b border-[#232e3c]">
              <p className="text-[10px] text-gray-500">钱包地址</p>
              <p className="text-xs text-gray-400 truncate font-mono">{account.address}</p>
            </div>
            <button
              onClick={() => { navigator.clipboard.writeText(account.address); setShowMenu(false) }}
              className="w-full px-3 py-2 text-left text-sm text-gray-300 hover:bg-[#242f3d] flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              复制地址
            </button>
            <button
              onClick={() => { disconnect(); setShowMenu(false) }}
              className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-[#242f3d] flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              断开连接
            </button>
          </div>
        </>
      )}
    </div>
  )
}
