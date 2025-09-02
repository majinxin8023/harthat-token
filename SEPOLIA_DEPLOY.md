# Sepolia 测试网部署指南

## 1. 环境配置

### 创建 .env 文件

在项目根目录创建 `.env` 文件，添加以下配置：

```bash
# Sepolia 测试网配置
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
SEPOLIA_PRIVATE_KEY=YOUR_PRIVATE_KEY_HERE
```

### 获取 RPC URL

从以下任一服务获取免费的 Sepolia RPC URL：

1. **Infura** (推荐)

   - 访问: https://infura.io/
   - 注册账户并创建项目
   - 复制 Sepolia 网络的 RPC URL

2. **Alchemy**

   - 访问: https://www.alchemy.com/
   - 创建应用，选择 Sepolia 网络

3. **QuickNode**
   - 访问: https://www.quicknode.com/
   - 创建免费端点

### 获取私钥

1. 打开 MetaMask
2. 点击账户菜单 → 账户详情 → 导出私钥
3. ⚠️ **注意**: 私钥非常重要，请妥善保管，不要分享给任何人

### 获取测试 ETH

从以下水龙头获取免费的 Sepolia ETH：

- https://sepoliafaucet.com/
- https://faucets.chain.link/sepolia
- https://sepolia-faucet.pk910.de/

## 2. 部署步骤

### 第一步：设置环境变量

```bash
# 复制示例文件
cp .env.example .env

# 编辑 .env 文件，填入你的配置
nano .env
```

### 第二步：部署合约

```bash
# 部署到 Sepolia
node scripts/deploy-sepolia.js
```

### 第三步：验证合约（可选）

```bash
# 使用 Hardhat 验证
npx hardhat verify --network sepolia CONTRACT_ADDRESS "JinXinToken" "JXT" 18 1000000
```

## 3. MetaMask 配置

### 添加 Sepolia 网络

- 网络名称: Sepolia Test Network
- RPC URL: https://sepolia.infura.io/v3/YOUR_PROJECT_ID
- 链 ID: 11155111
- 货币符号: SepoliaETH
- 区块浏览器: https://sepolia.etherscan.io

### 添加代币

1. 在 MetaMask 中点击"导入代币"
2. 输入合约地址
3. 代币符号和小数位数会自动填充

## 4. 验证部署

### 区块浏览器

- 访问: https://sepolia.etherscan.io
- 搜索你的合约地址
- 查看交易记录和合约详情

### 测试功能

- 查看代币余额
- 进行转账测试
- 测试授权功能

## 5. 常见问题

### Gas 费用不足

- 确保账户有足够的 SepoliaETH
- 从水龙头获取更多测试 ETH

### RPC 连接失败

- 检查 RPC URL 是否正确
- 确认网络连接正常
- 尝试其他 RPC 提供商

### 私钥错误

- 确保私钥格式正确（以 0x 开头）
- 检查私钥对应的账户是否有足够余额

## 6. 安全提醒

⚠️ **重要安全提醒**:

- 永远不要将私钥提交到代码仓库
- 使用测试网进行开发和测试
- 主网部署前请仔细审计合约代码
- 妥善保管私钥和助记词
