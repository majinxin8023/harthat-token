import { ethers } from "ethers";

async function main() {
  console.log("🧪 开始测试 JinXinToken 的兑换功能...");

  // 连接到本地网络
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

  // 使用默认私钥创建钱包
  const privateKey =
    "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
  const deployer = new ethers.Wallet(privateKey, provider);

  // 创建第二个测试账户
  const testAccount = new ethers.Wallet(
    "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d",
    provider
  );

  console.log("📝 部署账户:", deployer.address);
  console.log("🧪 测试账户:", testAccount.address);

  // 检查账户余额
  const deployerBalance = await provider.getBalance(deployer.address);
  const testAccountBalance = await provider.getBalance(testAccount.address);

  console.log("💰 部署账户余额:", ethers.formatEther(deployerBalance), "ETH");
  console.log(
    "💰 测试账户余额:",
    ethers.formatEther(testAccountBalance),
    "ETH"
  );

  // 合约地址（需要先部署合约）
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // 请替换为实际地址

  try {
    // 读取合约 ABI
    const contractArtifact = await import(
      "../artifacts/contracts/JinXinToken.sol/JinXinToken.json",
      { with: { type: "json" } }
    );

    const contract = new ethers.Contract(
      contractAddress,
      contractArtifact.default.abi,
      deployer
    );

    console.log("\n📋 合约信息:");
    console.log("  地址:", contractAddress);

    // 获取代币基本信息
    const name = await contract.name();
    const symbol = await contract.symbol();
    const decimals = await contract.decimals();
    const totalSupply = await contract.totalSupply();
    const owner = await contract.getOwner();

    console.log("  名称:", name);
    console.log("  符号:", symbol);
    console.log("  小数位数:", decimals);
    console.log(
      "  总供应量:",
      ethers.formatUnits(totalSupply, decimals),
      symbol
    );
    console.log("  所有者:", owner);

    // 获取兑换信息
    const exchangeRate = await contract.getExchangeRate();
    const minExchangeAmount = await contract.getMinExchangeAmount();
    const contractETHBalance = await contract.getContractETHBalance();

    console.log("\n💱 兑换信息:");
    console.log("  兑换比例: 1 ETH =", exchangeRate.toLocaleString(), "个代币");
    console.log(
      "  最小兑换数量:",
      ethers.formatEther(minExchangeAmount),
      "ETH"
    );
    console.log(
      "  合约 ETH 余额:",
      ethers.formatEther(contractETHBalance),
      "ETH"
    );

    // 测试 1: 用 ETH 购买代币
    console.log("\n🔄 测试 1: 用 ETH 购买代币");

    const buyAmount = ethers.parseEther("0.01"); // 0.01 ETH
    console.log("  购买数量:", ethers.formatEther(buyAmount), "ETH");

    // 记录购买前的余额
    const beforeBalance = await contract.balanceOf(testAccount.address);
    const beforeETHBalance = await provider.getBalance(testAccount.address);
    const beforeContractTokenBalance = await contract.balanceOf(
      contractAddress
    );

    console.log(
      "  购买前代币余额:",
      ethers.formatUnits(beforeBalance, decimals),
      symbol
    );
    console.log(
      "  购买前 ETH 余额:",
      ethers.formatEther(beforeETHBalance),
      "ETH"
    );
    console.log(
      "  购买前合约代币余额:",
      ethers.formatUnits(beforeContractTokenBalance, decimals),
      symbol
    );

    // 执行购买
    const buyTx = await contract
      .connect(testAccount)
      .buyTokens({ value: buyAmount });
    await buyTx.wait();

    console.log("  ✅ 购买交易成功，交易哈希:", buyTx.hash);

    // 检查购买后的余额
    const afterBalance = await contract.balanceOf(testAccount.address);
    const afterETHBalance = await provider.getBalance(testAccount.address);
    const afterContractTokenBalance = await contract.balanceOf(contractAddress);

    console.log(
      "  购买后代币余额:",
      ethers.formatUnits(afterBalance, decimals),
      symbol
    );
    console.log(
      "  购买后 ETH 余额:",
      ethers.formatEther(afterETHBalance),
      "ETH"
    );
    console.log(
      "  购买后合约代币余额:",
      ethers.formatUnits(afterContractTokenBalance, decimals),
      symbol
    );

    const tokensReceived = afterBalance - beforeBalance;
    const tokensDeducted =
      beforeContractTokenBalance - afterContractTokenBalance;
    console.log(
      "  收到的代币数量:",
      ethers.formatUnits(tokensReceived, decimals),
      symbol
    );
    console.log(
      "  合约扣除的代币数量:",
      ethers.formatUnits(tokensDeducted, decimals),
      symbol
    );

    // 测试 2: 出售代币换回 ETH
    console.log("\n🔄 测试 2: 出售代币换回 ETH");

    const sellAmount = tokensReceived / 2n; // 出售一半的代币
    console.log(
      "  出售数量:",
      ethers.formatUnits(sellAmount, decimals),
      symbol
    );

    // 记录出售前的余额
    const beforeSellBalance = await contract.balanceOf(testAccount.address);
    const beforeSellETHBalance = await provider.getBalance(testAccount.address);
    const beforeSellContractTokenBalance = await contract.balanceOf(
      contractAddress
    );

    console.log(
      "  出售前代币余额:",
      ethers.formatUnits(beforeSellBalance, decimals),
      symbol
    );
    console.log(
      "  出售前 ETH 余额:",
      ethers.formatEther(beforeSellETHBalance),
      "ETH"
    );
    console.log(
      "  出售前合约代币余额:",
      ethers.formatUnits(beforeSellContractTokenBalance, decimals),
      symbol
    );

    // 执行出售
    const sellTx = await contract.connect(testAccount).sellTokens(sellAmount);
    await sellTx.wait();

    console.log("  ✅ 出售交易成功，交易哈希:", sellTx.hash);

    // 检查出售后的余额
    const afterSellBalance = await contract.balanceOf(testAccount.address);
    const afterSellETHBalance = await provider.getBalance(testAccount.address);
    const afterSellContractTokenBalance = await contract.balanceOf(
      contractAddress
    );

    console.log(
      "  出售后代币余额:",
      ethers.formatUnits(afterSellBalance, decimals),
      symbol
    );
    console.log(
      "  出售后 ETH 余额:",
      ethers.formatEther(afterSellETHBalance),
      "ETH"
    );
    console.log(
      "  出售后合约代币余额:",
      ethers.formatUnits(afterSellContractTokenBalance, decimals),
      symbol
    );

    const ethReceived = afterSellETHBalance - beforeSellETHBalance;
    const tokensReturned =
      afterSellContractTokenBalance - beforeSellContractTokenBalance;
    console.log("  收到的 ETH 数量:", ethers.formatEther(ethReceived), "ETH");
    console.log(
      "  合约收回的代币数量:",
      ethers.formatUnits(tokensReturned, decimals),
      symbol
    );

    // 测试 3: 查看合约状态
    console.log("\n📊 测试 3: 查看合约状态");

    const finalContractETHBalance = await contract.getContractETHBalance();
    const finalTotalSupply = await contract.totalSupply();

    console.log(
      "  最终合约 ETH 余额:",
      ethers.formatEther(finalContractETHBalance),
      "ETH"
    );
    console.log(
      "  最终代币总供应量:",
      ethers.formatUnits(finalTotalSupply, decimals),
      symbol
    );

    // 测试 4: 测试最小兑换数量限制
    console.log("\n🔄 测试 4: 测试最小兑换数量限制");

    const smallAmount = ethers.parseEther("0.0001"); // 0.0001 ETH，小于最小兑换数量
    console.log(
      "  尝试购买数量:",
      ethers.formatEther(smallAmount),
      "ETH (小于最小兑换数量)"
    );

    try {
      const smallBuyTx = await contract
        .connect(testAccount)
        .buyTokens({ value: smallAmount });
      await smallBuyTx.wait();
      console.log("  ❌ 意外成功，应该失败");
    } catch (error) {
      console.log("  ✅ 正确失败，错误信息:", error.message);
    }

    console.log("\n🎉 所有测试完成!");
  } catch (error) {
    console.error("❌ 测试失败:", error);

    if (error.message.includes("contract not deployed")) {
      console.log("\n💡 请先部署合约:");
      console.log("  npx hardhat run scripts/deploy.js --network localhost");
    }
  }
}

// 错误处理
main()
  .then(() => {
    console.log("\n🎉 测试完成!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ 测试失败:", error);
    process.exit(1);
  });
