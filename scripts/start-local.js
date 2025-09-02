import hre from "hardhat";

async function main() {
  console.log("🚀 启动本地 Hardhat 网络...");

  // 启动本地网络
  const network = await hre.ethers.provider.getNetwork();
  console.log("🌐 网络信息:");
  console.log("  链 ID:", network.chainId);
  console.log("  网络名称:", network.name);

  // 获取预定义账户
  const accounts = await hre.ethers.getSigners();
  console.log("\n👥 可用账户:");

  for (let i = 0; i < Math.min(5, accounts.length); i++) {
    const account = accounts[i];
    const balance = await hre.ethers.provider.getBalance(account.address);
    console.log(`  ${i + 1}. ${account.address}`);
    console.log(`     余额: ${hre.ethers.formatEther(balance)} ETH`);
    console.log(`     私钥: ${account.privateKey}`);
    console.log("");
  }

  console.log("=".repeat(60));
  console.log("📱 MetaMask 配置:");
  console.log("=".repeat(60));
  console.log("1. 打开 MetaMask");
  console.log("2. 点击网络选择器");
  console.log("3. 选择 '添加网络'");
  console.log("4. 填写以下信息:");
  console.log("   网络名称: Hardhat Local");
  console.log("   RPC URL: http://127.0.0.1:8545");
  console.log("   链 ID: 31337");
  console.log("   货币符号: ETH");
  console.log("   区块浏览器: 留空");
  console.log("");
  console.log("5. 保存网络");
  console.log("6. 导入账户（使用上面的私钥）");

  console.log("\n" + "=".repeat(60));
  console.log("🔧 下一步操作:");
  console.log("=".repeat(60));
  console.log("1. 保持此终端运行");
  console.log(
    "2. 在另一个终端运行: npx hardhat run scripts/deploy.js --network localhost"
  );
  console.log("3. 在 MetaMask 中添加代币合约");
  console.log("4. 测试代币功能");

  console.log("\n⏳ 本地网络运行中... (按 Ctrl+C 停止)");

  // 保持网络运行
  process.on("SIGINT", () => {
    console.log("\n🛑 正在停止本地网络...");
    process.exit(0);
  });
}

main()
  .then(() => {
    // 保持进程运行
  })
  .catch((error) => {
    console.error("❌ 启动失败:", error);
    process.exit(1);
  });
