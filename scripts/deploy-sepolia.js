import { ethers } from "ethers";
import dotenv from "dotenv";

// 加载环境变量
dotenv.config();

async function main() {
  // 获取命令行参数，决定部署哪个合约
  const contractType = process.argv[2] || "token"; // 默认部署代币合约

  console.log("🚀 开始部署合约到 Sepolia 测试网...");
  console.log(
    "📋 部署类型:",
    contractType === "token"
      ? "JinXinToken (ERC20代币)"
      : "CoursePlatform (课程平台)"
  );

  // 连接到 Sepolia 测试网
  const rpcUrl = process.env.SEPOLIA_RPC_URL;
  const privateKey = process.env.SEPOLIA_PRIVATE_KEY;

  if (!rpcUrl || !privateKey) {
    console.error("❌ 环境变量未配置");
    console.log("请确保 .env 文件包含以下变量:");
    console.log(
      "  SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID"
    );
    console.log("  SEPOLIA_PRIVATE_KEY=YOUR_PRIVATE_KEY");
    process.exit(1);
  }

  console.log("🌐 连接到 Sepolia 测试网...");
  console.log("📡 RPC URL:", rpcUrl.substring(0, 50) + "...");

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const deployer = new ethers.Wallet(privateKey, provider);

  console.log("📝 部署账户:", deployer.address);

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

  let contract;
  let contractAddress;

  if (contractType === "token") {
    // 部署 JinXinToken 合约
    console.log("\n🔨 正在部署 JinXinToken 合约到 Sepolia...");

    // 代币配置参数
    const tokenName = "JinXinToken";
    const tokenSymbol = "JXT";
    const tokenDecimals = 18;
    const initialSupply = 1000000; // 100万代币
    const exchangeRate = 1000; // 1 ETH = 1000 个代币

    console.log("📋 代币配置:");
    console.log("  名称:", tokenName);
    console.log("  符号:", tokenSymbol);
    console.log("  小数位数:", tokenDecimals);
    console.log("  初始供应量:", initialSupply.toLocaleString(), "代币");
    console.log("  兑换比例: 1 ETH =", exchangeRate.toLocaleString(), "个代币");

    // 读取合约 ABI 和字节码
    const contractArtifact = await import(
      "../artifacts/contracts/JinXinToken.sol/JinXinToken.json",
      { with: { type: "json" } }
    );

    const factory = new ethers.ContractFactory(
      contractArtifact.default.abi,
      contractArtifact.default.bytecode,
      deployer
    );

    // 估算 gas 费用
    const estimatedGas = await factory.getDeployTransaction(
      tokenName,
      tokenSymbol,
      tokenDecimals,
      initialSupply,
      exchangeRate
    ).gasLimit;

    console.log("⛽ 预估 Gas 用量:", estimatedGas?.toString() || "未知");

    contract = await factory.deploy(
      tokenName,
      tokenSymbol,
      tokenDecimals,
      initialSupply,
      exchangeRate
    );

    console.log("📤 交易已提交，等待确认...");
    console.log("🔗 交易哈希:", contract.deploymentTransaction()?.hash);

    await contract.waitForDeployment();
    contractAddress = await contract.getAddress();
  } else if (contractType === "course") {
    // 部署 CoursePlatform 合约
    console.log("\n🔨 正在部署 CoursePlatform 合约到 Sepolia...");

    // 获取JXT代币合约地址（从环境变量或使用已知地址）
    const jxtTokenAddress = process.env.JXT_TOKEN_ADDRESS;
    if (!jxtTokenAddress) {
      console.error("❌ 未找到JXT代币合约地址");
      console.log("请确保 .env 文件包含以下变量:");
      console.log("  JXT_TOKEN_ADDRESS=0x...");
      console.log(
        "\n💡 提示: 请先部署JXT代币合约，然后将其地址添加到环境变量中"
      );
      process.exit(1);
    }

    console.log("📋 课程平台配置:");
    console.log("  JXT代币地址:", jxtTokenAddress);

    // 读取合约 ABI 和字节码
    const contractArtifact = await import(
      "../artifacts/contracts/CoursePlatform.sol/CoursePlatform.json",
      { with: { type: "json" } }
    );

    const factory = new ethers.ContractFactory(
      contractArtifact.default.abi,
      contractArtifact.default.bytecode,
      deployer
    );

    // 估算 gas 费用
    const estimatedGas = await factory.getDeployTransaction(jxtTokenAddress)
      .gasLimit;
    console.log("⛽ 预估 Gas 用量:", estimatedGas?.toString() || "未知");

    contract = await factory.deploy(jxtTokenAddress);

    console.log("📤 交易已提交，等待确认...");
    console.log("🔗 交易哈希:", contract.deploymentTransaction()?.hash);

    await contract.waitForDeployment();
    contractAddress = await contract.getAddress();
  } else {
    console.error("❌ 无效的合约类型。请使用 'token' 或 'course'");
    console.log("💡 使用方法:");
    console.log("  node scripts/deploy-sepolia.js token   # 部署代币合约");
    console.log("  node scripts/deploy-sepolia.js course  # 部署课程平台合约");
    process.exit(1);
  }

  console.log("✅ 合约部署成功!");
  console.log("📍 合约地址:", contractAddress);
  console.log(
    "🔍 在 Etherscan 上查看: https://sepolia.etherscan.io/address/" +
      contractAddress
  );

  // 根据合约类型显示不同的信息
  if (contractType === "token") {
    // 获取代币信息
    const name = await contract.name();
    const symbol = await contract.symbol();
    const decimals = await contract.decimals();
    const totalSupply = await contract.totalSupply();
    const owner = await contract.getOwner();

    console.log("\n📊 代币信息:");
    console.log("  名称:", name);
    console.log("  符号:", symbol);
    console.log("  小数位数:", decimals);
    console.log(
      "  总供应量:",
      ethers.formatUnits(totalSupply, decimals),
      symbol
    );
    console.log("  所有者:", owner);

    // 检查部署者余额
    const deployerBalance = await contract.balanceOf(deployer.address);
    console.log(
      "  部署者余额:",
      ethers.formatUnits(deployerBalance, decimals),
      symbol
    );

    // 获取兑换信息
    const exchangeRate = await contract.getExchangeRate();
    const minExchangeAmount = await contract.getMinExchangeAmount();
    const contractTokenBalance = await contract.balanceOf(contractAddress);
    const contractETHBalance = await contract.getContractETHBalance();

    console.log("\n💱 兑换信息:");
    console.log("  兑换比例: 1 ETH =", exchangeRate.toLocaleString(), "个代币");
    console.log(
      "  最小兑换数量:",
      ethers.formatEther(minExchangeAmount),
      "ETH"
    );
    console.log(
      "  合约代币余额:",
      ethers.formatUnits(contractTokenBalance, decimals),
      symbol
    );
    console.log(
      "  合约 ETH 余额:",
      ethers.formatEther(contractETHBalance),
      "ETH"
    );
  } else if (contractType === "course") {
    // 获取课程平台信息
    const nextCourseId = await contract.nextCourseId();
    console.log("\n📊 课程平台信息:");
    console.log("  下一个课程ID:", nextCourseId.toString());
    console.log("  部署者:", deployer.address);
  }

  console.log("\n" + "=".repeat(60));
  console.log("🎯 MetaMask 配置指南:");
  console.log("=".repeat(60));

  console.log("\n1️⃣ 确认 Sepolia 网络已添加到 MetaMask:");
  console.log("  网络名称: Sepolia Test Network");
  console.log("  RPC URL:", rpcUrl);
  console.log("  链 ID: 11155111");
  console.log("  货币符号: SepoliaETH");
  console.log("  区块浏览器: https://sepolia.etherscan.io");

  console.log("\n2️⃣ 导入部署账户（如需要）:");
  console.log("  账户地址:", deployer.address);
  console.log("  ⚠️  私钥已在 .env 文件中配置");

  console.log("\n3️⃣ 添加代币到 MetaMask:");
  console.log("  代币合约地址:", contractAddress);
  if (contractType === "token") {
    console.log("  代币符号: JXT");
    console.log("  小数位数: 18");
  } else {
    console.log("  合约类型: 课程平台");
  }

  console.log("\n4️⃣ 验证合约（可选）:");
  if (contractType === "token") {
    console.log(
      `  npx hardhat verify --network sepolia ${contractAddress} "JinXinToken" "JXT" 18 1000000 1000`
    );
  } else {
    console.log(
      `  npx hardhat verify --network sepolia ${contractAddress} "${jxtTokenAddress}"`
    );
  }

  console.log("\n" + "=".repeat(60));
  console.log("🔧 测试功能:");
  console.log("=".repeat(60));
  if (contractType === "token") {
    console.log("  - 在 MetaMask 中查看代币余额");
    console.log("  - 转账给其他地址进行测试");
    console.log("  - 使用 dApp 进行 ETH ↔ JXT 兑换");
    console.log("  - 在 Etherscan 上查看所有交易记录");
  } else {
    console.log("  - 使用 dApp 创建课程");
    console.log("  - 购买课程进行测试");
    console.log("  - 在 Etherscan 上查看课程创建事件");
  }

  // 返回合约实例和地址，方便后续使用
  return {
    contract: contract,
    address: contractAddress,
    deployer: deployer.address,
    network: "sepolia",
    etherscanUrl: `https://sepolia.etherscan.io/address/${contractAddress}`,
  };
}

// 错误处理
main()
  .then((result) => {
    console.log("\n🎉 Sepolia 部署完成!");
    console.log("📋 部署摘要:");
    console.log("  合约地址:", result.address);
    console.log("  部署者:", result.deployer);
    console.log("  网络:", result.network);
    console.log("  Etherscan:", result.etherscanUrl);
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Sepolia 部署失败:", error);

    // 提供常见错误的解决方案
    if (error.message?.includes("insufficient funds")) {
      console.log("\n💡 解决方案:");
      console.log("  - 请确保账户有足够的 SepoliaETH");
      console.log("  - 从水龙头获取测试 ETH: https://sepoliafaucet.com/");
    } else if (error.message?.includes("network")) {
      console.log("\n💡 解决方案:");
      console.log("  - 检查 RPC URL 是否正确");
      console.log("  - 确认网络连接正常");
      console.log("  - 尝试其他 RPC 提供商");
    } else if (error.message?.includes("private key")) {
      console.log("\n💡 解决方案:");
      console.log("  - 检查 .env 文件中的私钥格式");
      console.log("  - 确保私钥以 0x 开头（如果需要）");
    }

    process.exit(1);
  });
