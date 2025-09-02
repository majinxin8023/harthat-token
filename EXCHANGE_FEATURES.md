# JinXinToken ETH 兑换功能说明

## 概述

`JinXinToken` 合约现在支持 ETH 与代币的双向兑换功能，用户可以：

- 用 ETH 购买代币
- 用代币换回 ETH

## 主要功能

### 1. 代币购买 (buyTokens)

- **功能**: 用户发送 ETH 到合约，合约从自己的代币余额中转移代币给用户
- **调用方式**: `buyTokens()` (payable 函数)
- **计算公式**: 代币数量 = ETH 数量 × 兑换比例
- **示例**: 如果兑换比例是 1000，发送 0.01 ETH 将获得 10 个代币
- **机制**: 合约必须预先拥有足够的代币余额来支持兑换

### 2. 代币出售 (sellTokens)

- **功能**: 用户将代币转移给合约，获得对应数量的 ETH
- **调用方式**: `sellTokens(uint256 tokenAmount)`
- **计算公式**: ETH 数量 = 代币数量 ÷ 兑换比例
- **示例**: 如果兑换比例是 1000，出售 10 个代币将获得 0.01 ETH
- **机制**: 合约必须预先拥有足够的 ETH 余额来支持兑换

### 3. 兑换比例管理

- **当前比例**: `getExchangeRate()` - 返回当前兑换比例
- **更新比例**: `updateExchangeRate(uint256 newRate)` - 仅所有者可调用
- **默认设置**: 1 ETH = 1000 个代币

### 4. 最小兑换限制

- **最小数量**: `getMinExchangeAmount()` - 返回最小兑换数量
- **默认设置**: 0.001 ETH
- **更新限制**: `updateMinExchangeAmount(uint256 newMinAmount)` - 仅所有者可调用

### 5. 代币分配机制

- **部署者分配**: 80% 的代币分配给合约部署者
- **合约储备**: 20% 的代币分配给合约本身，用于支持兑换功能
- **自动分配**: 部署时自动完成代币分配，无需手动操作

## 合约状态查询

### 基本信息

- `name()` - 代币名称
- `symbol()` - 代币符号
- `decimals()` - 小数位数
- `totalSupply()` - 总供应量
- `balanceOf(address)` - 指定地址的代币余额

### 兑换信息

- `getExchangeRate()` - 当前兑换比例
- `getMinExchangeAmount()` - 最小兑换数量
- `getContractETHBalance()` - 合约 ETH 余额

### 权限信息

- `getOwner()` - 合约所有者地址

## 部署和测试

### 1. 启动本地网络

```bash
npx hardhat node
```

### 2. 部署合约

```bash
npx hardhat run scripts/deploy.js --network localhost
```

### 3. 测试兑换功能

```bash
npx hardhat run scripts/test-exchange.js --network localhost
```

## 使用示例

### 前端调用示例 (JavaScript)

```javascript
import { ethers } from "ethers";

// 连接合约
const contract = new ethers.Contract(contractAddress, abi, signer);

// 购买代币
async function buyTokens(ethAmount) {
  try {
    const tx = await contract.buyTokens({
      value: ethers.parseEther(ethAmount),
    });
    await tx.wait();
    console.log("购买成功!");
  } catch (error) {
    console.error("购买失败:", error);
  }
}

// 出售代币
async function sellTokens(tokenAmount) {
  try {
    const tx = await contract.sellTokens(tokenAmount);
    await tx.wait();
    console.log("出售成功!");
  } catch (error) {
    console.error("出售失败:", error);
  }
}

// 查询兑换比例
async function getExchangeRate() {
  const rate = await contract.getExchangeRate();
  console.log("兑换比例: 1 ETH =", rate.toString(), "个代币");
}
```

### MetaMask 调用示例

1. **购买代币**:

   - 在 MetaMask 中发送 ETH 到合约地址
   - 或者调用 `buyTokens()` 函数并附加 ETH

2. **出售代币**:
   - 调用 `sellTokens(tokenAmount)` 函数
   - 指定要出售的代币数量

## 安全特性

### 1. 权限控制

- 只有合约所有者可以：
  - 更新兑换比例
  - 更新最小兑换数量
  - 铸造新代币
  - 提取合约中的 ETH

### 2. 输入验证

- 兑换数量必须大于 0
- ETH 数量必须大于最小兑换数量
- 代币余额必须足够

### 3. 重入攻击防护

- 使用 OpenZeppelin 的 `_mint` 和 `_burn` 函数
- 安全的 ETH 转账

## 事件监听

合约会发出以下事件，前端可以监听：

```javascript
// 代币购买事件
contract.on("TokensPurchased", (buyer, ethAmount, tokenAmount) => {
  console.log(`${buyer} 购买了 ${tokenAmount} 个代币，花费 ${ethAmount} ETH`);
});

// 代币出售事件
contract.on("TokensSold", (seller, tokenAmount, ethAmount) => {
  console.log(`${seller} 出售了 ${tokenAmount} 个代币，获得 ${ethAmount} ETH`);
});

// 兑换比例更新事件
contract.on("ExchangeRateUpdated", (oldRate, newRate) => {
  console.log(`兑换比例从 ${oldRate} 更新为 ${newRate}`);
});
```

## 注意事项

1. **兑换比例**: 当前设置为 1 ETH = 1000 个代币，可以根据需要调整
2. **最小兑换**: 防止小额兑换，默认 0.001 ETH
3. **精度**: 代币使用 18 位小数，确保计算精度
4. **Gas 费用**: 兑换操作需要支付 Gas 费用
5. **滑点**: 当前实现没有滑点保护，适合简单的兑换场景
6. **合约余额**: 合约必须预先拥有足够的代币和 ETH 余额来支持兑换
7. **代币分配**: 部署时 20% 的代币自动分配给合约作为兑换储备

## 扩展建议

1. **流动性池**: 可以集成 Uniswap 等 DEX 提供更好的流动性
2. **价格预言机**: 集成 Chainlink 等预言机获取实时价格
3. **滑点保护**: 添加滑点保护机制
4. **手续费**: 可以添加交易手续费
5. **限价单**: 支持限价单交易

## 故障排除

### 常见错误

1. **"ETH amount too small"**: 兑换数量小于最小限制
2. **"insufficient token balance"**: 代币余额不足
3. **"only owner can..."**: 权限不足

### 解决方案

1. 检查兑换数量是否满足最小要求
2. 确保账户有足够的代币余额
3. 使用正确的账户调用管理员函数

## 技术支持

如有问题，请检查：

1. 合约是否正确部署
2. 网络连接是否正常
3. 账户是否有足够的 ETH 和代币
4. 函数参数是否正确
