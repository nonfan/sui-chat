# SuiChat

基于 Sui 公链的去中心化 Web3 聊天应用，Telegram 风格 UI。

## 功能

- ✅ 钱包连接 (Wallet as Identity)
- ✅ 用户 Profile 与昵称
- ✅ 好友系统 (发送/接受/拒绝请求)
- ✅ 创建聊天室
- ✅ 发送/接收消息
- ✅ 主题设置 (8种主题色)
- ✅ 聊天壁纸自定义
- ✅ 地址生成头像

## 项目结构

```
sui-chat/
├── move/                 # Sui Move 智能合约
│   └── sources/chat.move
└── frontend/             # React 前端
    └── src/
        ├── components/   # UI 组件
        ├── hooks/        # 自定义 Hooks
        └── utils/        # 工具函数
```

## 快速开始

### 1. 部署 Move 合约

```bash
cd move
sui move build
sui client publish --gas-budget 100000000
```

部署后，复制 Package ID 到 `frontend/src/constants.ts`

### 2. 启动前端

```bash
cd frontend
npm install
npm run dev
```

## 技术栈

- **区块链**: Sui Network + Move
- **前端**: React + TypeScript + Vite
- **钱包**: @mysten/dapp-kit
- **样式**: Tailwind CSS
