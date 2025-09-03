# 课程平台合约部署指南

## 概述

本指南将帮助你将修改后的课程平台合约部署到 Sepolia 测试网。新合约支持使用 JXT 代币购买课程。

## 前置条件

1. **Node.js 环境**: 确保已安装 Node.js
2. **测试 ETH**: 在 Sepolia 测试网有足够的 ETH 支付 gas 费用
3. **JXT 代币合约**: 已部署的 JXT 代币合约地址

## 部署步骤

### 1. 环境配置

确保你的 `.env` 文件包含以下变量：

```bash
# Sepolia测试网RPC URL
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID

# 部署账户私钥
SEPOLIA_PRIVATE_KEY=YOUR_PRIVATE_KEY

# JXT代币合约地址（必须先部署JXT代币合约）
JXT_TOKEN_ADDRESS=0x...
```

### 2. 部署 JXT 代币合约（如果还没有）

```bash
# 部署JXT代币合约
node scripts/deploy-sepolia.js token
```

部署成功后，将 JXT 代币合约地址添加到 `.env` 文件中。

### 3. 部署课程平台合约

由于 Hardhat 编译问题，我们使用直接部署脚本：

```bash
# 使用直接部署脚本
node scripts/deploy-course-direct.js
```

### 4. 验证部署

部署成功后，脚本会输出：

- 合约地址
- 交易哈希
- 部署信息文件

### 5. 更新前端配置

在 `web3-course/src/config/contract.js` 中更新合约地址：

```javascript
export const CONTRACT_CONFIG = {
  // Sepolia测试网配置
  NETWORK: {
    chainId: 11155111,
    name: "Sepolia Test Network",
    rpcUrl: "https://sepolia.infura.io/v3/YOUR_PROJECT_ID",
    blockExplorer: "https://sepolia.etherscan.io"
  },

  // 课程平台合约地址（更新这里）
  CONTRACT_ADDRESS: "0x...", // 新部署的合约地址

  // JXT代币合约地址
  TOKEN_ADDRESS: "0x...", // JXT代币合约地址

  // 合约ABI
  CONTRACT_ABI: [...], // 需要更新为新的ABI
  TOKEN_ABI: [...]
};
```

## 合约功能

### 新增功能

1. **JXT 代币支付**: 使用 JXT 代币购买课程，不再使用 ETH
2. **动态小数位数**: 自动获取 JXT 代币的小数位数
3. **授权机制**: 需要先授权 JXT 代币给合约才能购买

### 主要函数

- `createCourse(string _title, uint64 _price)`: 创建课程
- `purchaseCourse(uint128 _courseId)`: 使用 JXT 代币购买课程
- `hasPurchased(uint128 _courseId, address _user)`: 查询购买状态
- `withdraw(uint128 _courseId)`: 课程作者提取收益
- `getCourse(uint128 _courseId)`: 获取课程信息
- `getCourseBalance(uint128 _courseId)`: 获取课程收益

## 测试流程

### 1. 获取 JXT 代币

1. 访问课程平台首页
2. 点击"兑换 JXT 币"按钮
3. 使用 ETH 购买 JXT 代币

### 2. 创建课程

1. 访问"创建课程"页面
2. 填写课程信息
3. 提交创建课程交易

### 3. 购买课程

1. 访问"课程市场"页面
2. 选择要购买的课程
3. 点击"授权 JXT"按钮（首次购买需要）
4. 点击"立即购买"按钮
5. 确认交易

### 4. 提取收益

1. 课程作者可以提取课程收益
2. 调用`withdraw`函数
3. 收益以 JXT 代币形式发放

## 故障排除

### 常见问题

1. **"Insufficient JXT balance"**: JXT 代币余额不足

   - 解决方案: 购买更多 JXT 代币

2. **"Insufficient JXT allowance"**: 授权额度不足

   - 解决方案: 重新授权 JXT 代币给合约

3. **"Course does not exist"**: 课程不存在

   - 解决方案: 检查课程 ID 是否正确

4. **"Already purchased"**: 已经购买过该课程
   - 解决方案: 检查购买状态

### 调试信息

合约部署后，可以通过以下方式查看调试信息：

1. **Etherscan**: 查看交易详情和合约状态
2. **控制台日志**: 前端会输出详细的调试信息
3. **合约事件**: 监听合约事件了解操作状态

## 安全注意事项

1. **私钥安全**: 不要将私钥提交到代码仓库
2. **测试环境**: 确保在测试网环境进行测试
3. **Gas 费用**: 确保账户有足够的 ETH 支付 gas 费用
4. **合约验证**: 建议验证合约代码以提高透明度

## 支持

如果遇到问题，请检查：

1. 网络连接是否正常
2. 账户余额是否充足
3. 合约地址是否正确
4. 环境变量是否配置正确

## 更新日志

- **v2.0**: 支持 JXT 代币支付
- **v1.0**: 基础 ETH 支付功能
