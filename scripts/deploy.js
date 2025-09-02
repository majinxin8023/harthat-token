import { ethers } from "ethers";

async function main() {
  // 获取命令行参数，决定部署哪个合约
  const contractType = process.argv[2] || "token"; // 默认部署代币合约

  console.log("🚀 开始部署合约到本地网络...");
  console.log(
    "📋 部署类型:",
    contractType === "token"
      ? "JinXinToken (ERC20代币)"
      : "CoursePlatform (课程平台)"
  );

  // 连接到本地网络
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

  // 使用默认私钥创建钱包
  const privateKey =
    "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
  const deployer = new ethers.Wallet(privateKey, provider);

  console.log("📝 部署账户:", deployer.address);
  console.log(
    "💰 账户余额:",
    ethers.formatEther(await provider.getBalance(deployer.address)),
    "ETH"
  );

  let contract;
  let contractAddress;

  if (contractType === "token") {
    // 部署 JinXinToken 合约
    console.log("\n🔨 正在部署 JinXinToken 合约...");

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

    contract = await factory.deploy(
      tokenName,
      tokenSymbol,
      tokenDecimals,
      initialSupply,
      exchangeRate
    );

    await contract.waitForDeployment();
    contractAddress = await contract.getAddress();
  } else if (contractType === "course") {
    // 部署 CoursePlatform 合约
    console.log("\n🔨 正在部署 CoursePlatform 合约...");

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

    contract = await factory.deploy();
    await contract.waitForDeployment();
    contractAddress = await contract.getAddress();
  } else {
    console.error("❌ 无效的合约类型。请使用 'token' 或 'course'");
    console.log("💡 使用方法:");
    console.log("  node scripts/deploy.js token   # 部署代币合约");
    console.log("  node scripts/deploy.js course  # 部署课程平台合约");
    process.exit(1);
  }

  console.log("✅ 合约部署成功!");
  console.log("📍 合约地址:", contractAddress);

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

  console.log("\n1️⃣ 添加本地网络到 MetaMask:");
  console.log("  网络名称: Hardhat Local");
  console.log("  RPC URL: http://127.0.0.1:8545");
  console.log("  链 ID: 31337");
  console.log("  货币符号: ETH");
  console.log("  区块浏览器: 留空");

  console.log("\n2️⃣ 导入测试账户:");
  console.log(
    "  私钥: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
  );
  console.log("  这个账户有 10000 ETH 测试余额");

  console.log("\n3️⃣ 添加代币到 MetaMask:");
  console.log("  代币合约地址:", contractAddress);
  if (contractType === "token") {
    console.log("  代币符号: JXT");
    console.log("  小数位数: 18");
  } else {
    console.log("  合约类型: 课程平台");
  }

  console.log("\n4️⃣ 测试功能:");
  if (contractType === "token") {
    console.log("  - 查看代币余额");
    console.log("  - 转账给其他地址");
    console.log("  - 授权其他地址使用代币");
    console.log("  - 用 ETH 购买代币 (buyTokens)");
    console.log("  - 出售代币换回 ETH (sellTokens)");
    console.log("  - 查看兑换比例和最小兑换数量");
  } else {
    console.log("  - 创建课程");
    console.log("  - 购买课程");
    console.log("  - 查看课程信息");
  }

  console.log("\n" + "=".repeat(60));
  console.log("🔧 常用命令:");
  console.log("=".repeat(60));
  console.log("启动本地网络: npx hardhat node");
  console.log(
    "部署合约: npx hardhat run scripts/deploy.js --network localhost"
  );
  console.log("运行测试: npx hardhat test");
  console.log(
    "验证合约: npx hardhat verify --network localhost",
    contractAddress
  );

  // 返回合约实例和地址，方便后续使用
  return {
    contract: contract,
    address: contractAddress,
    deployer: deployer.address,
  };
}

// 错误处理
main()
  .then(() => {
    console.log("\n🎉 部署完成!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ 部署失败:", error);
    process.exit(1);
  });
