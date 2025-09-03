import { ethers } from "ethers";
import dotenv from "dotenv";
import fs from "fs";

// 加载环境变量
dotenv.config();

async function main() {
  console.log("🚀 开始部署课程平台合约到 Sepolia 测试网...");

  // 连接到 Sepolia 测试网
  const rpcUrl = process.env.SEPOLIA_RPC_URL;
  const privateKey = process.env.SEPOLIA_PRIVATE_KEY;
  const jxtTokenAddress = process.env.JXT_TOKEN_ADDRESS;

  if (!rpcUrl || !privateKey) {
    console.error("❌ 环境变量未配置");
    console.log("请确保 .env 文件包含以下变量:");
    console.log(
      "  SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID"
    );
    console.log("  SEPOLIA_PRIVATE_KEY=YOUR_PRIVATE_KEY");
    console.log("  JXT_TOKEN_ADDRESS=0x...");
    process.exit(1);
  }

  if (!jxtTokenAddress) {
    console.error("❌ 未找到JXT代币合约地址");
    console.log("请确保 .env 文件包含以下变量:");
    console.log("  JXT_TOKEN_ADDRESS=0x...");
    console.log("\n💡 提示: 请先部署JXT代币合约，然后将其地址添加到环境变量中");
    process.exit(1);
  }

  console.log("🌐 连接到 Sepolia 测试网...");
  console.log("📡 RPC URL:", rpcUrl.substring(0, 50) + "...");

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const deployer = new ethers.Wallet(privateKey, provider);

  console.log("📝 部署账户:", deployer.address);
  console.log("📋 课程平台配置:");
  console.log("  JXT代币地址:", jxtTokenAddress);

  // 检查账户余额
  const balance = await provider.getBalance(deployer.address);
  const balanceInEth = ethers.formatEther(balance);
  console.log("💰 账户余额:", balanceInEth, "SepoliaETH");

  if (parseFloat(balanceInEth) < 0.01) {
    console.warn("⚠️  警告: 账户余额较低，可能不足以支付 gas 费用");
    console.log("💡 请从水龙头获取测试 ETH:");
    console.log("   - https://sepoliafaucet.com/");
    console.log("   - https://faucets.chain.link/sepolia");
    console.log("   - https://sepolia-faucet.pk910.de/");
  }

  try {
    // 读取合约 ABI 和字节码
    console.log("\n📖 读取合约文件...");
    const contractArtifact = JSON.parse(
      fs.readFileSync(
        "./artifacts/contracts/CoursePlatform.sol/CoursePlatform.json",
        "utf8"
      )
    );

    // 创建合约工厂
    const factory = new ethers.ContractFactory(
      contractArtifact.abi,
      contractArtifact.bytecode,
      deployer
    );

    // 估算 gas 费用
    const estimatedGas = await factory.getDeployTransaction(jxtTokenAddress)
      .gasLimit;
    console.log("⛽ 预估 Gas 用量:", estimatedGas?.toString() || "未知");

    // 部署合约
    console.log("\n🔨 正在部署课程平台合约...");
    const contract = await factory.deploy(jxtTokenAddress);

    console.log("📤 交易已提交，等待确认...");
    console.log("🔗 交易哈希:", contract.deploymentTransaction()?.hash);

    await contract.waitForDeployment();
    const contractAddress = await contract.getAddress();

    console.log("✅ 合约部署成功!");
    console.log("📍 合约地址:", contractAddress);
    console.log(
      "🔍 在 Etherscan 上查看: https://sepolia.etherscan.io/address/" +
        contractAddress
    );

    // 验证部署
    const nextCourseId = await contract.nextCourseId();
    const jxtToken = await contract.jxtToken();

    console.log("\n📊 课程平台信息:");
    console.log("  下一个课程ID:", nextCourseId.toString());
    console.log("  JXT代币地址:", jxtToken);
    console.log("  部署者:", deployer.address);

    // 保存部署信息到文件
    const deploymentInfo = {
      contractAddress: contractAddress,
      jxtTokenAddress: jxtTokenAddress,
      deployer: deployer.address,
      transactionHash: contract.deploymentTransaction()?.hash,
      network: "sepolia",
      timestamp: new Date().toISOString(),
      abi: contractArtifact.abi,
    };

    fs.writeFileSync(
      "course-platform-deployment.json",
      JSON.stringify(deploymentInfo, null, 2)
    );

    console.log("\n💾 部署信息已保存到 course-platform-deployment.json");

    console.log("\n" + "=".repeat(60));
    console.log("🎯 下一步操作:");
    console.log("=".repeat(60));

    console.log("\n1️⃣ 更新前端配置:");
    console.log("  在 web3-course/src/config/contract.js 中更新:");
    console.log("  CONTRACT_ADDRESS:", contractAddress);

    console.log("\n2️⃣ 验证合约（可选）:");
    console.log(
      `  npx hardhat verify --network sepolia ${contractAddress} "${jxtTokenAddress}"`
    );

    console.log("\n3️⃣ 测试功能:");
    console.log("  - 创建课程");
    console.log("  - 购买课程（使用JXT代币）");
    console.log("  - 提取收益");

    console.log("\n4️⃣ 前端测试:");
    console.log("  - 确保JXT代币余额充足");
    console.log("  - 授权JXT代币给课程平台合约");
    console.log("  - 尝试购买课程");
  } catch (error) {
    console.error("❌ 部署失败:", error);
    if (error.code === "INSUFFICIENT_FUNDS") {
      console.log("\n💡 解决方案:");
      console.log("  1. 从水龙头获取更多测试ETH");
      console.log("  2. 检查私钥是否正确");
    }
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("❌ 脚本执行失败:", error);
  process.exit(1);
});
