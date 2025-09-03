import { ethers } from "ethers";
import dotenv from "dotenv";

// 加载环境变量
dotenv.config();

// 合约地址配置
const CONTRACTS = {
  coursePlatform: {
    address: "0x2253E88590Ab2Ac5606802EeC278C5fb9d497068",
    name: "CoursePlatform",
    constructorArgs: ["0xa35cbC136A784Dd105aa5891e04B0750B5dD736C"], // JXT代币地址
    etherscanUrl:
      "https://sepolia.etherscan.io/address/0x2253E88590Ab2Ac5606802EeC278C5fb9d497068",
  },
  jinXinToken: {
    address: "0xa35cbC136A784Dd105aa5891e04B0750B5dD736C",
    name: "JinXinToken",
    constructorArgs: ["JinXinToken", "JXT", 18, 1000000, 1000], // name, symbol, decimals, initialSupply, exchangeRate
    etherscanUrl:
      "https://sepolia.etherscan.io/address/0xa35cbC136A784Dd105aa5891e04B0750B5dD736C",
  },
};

async function verifyContract(contractName, contractInfo) {
  console.log(`\n🔍 开始验证 ${contractName} 合约...`);
  console.log(`📍 合约地址: ${contractInfo.address}`);
  console.log(
    `📋 构造函数参数: ${JSON.stringify(contractInfo.constructorArgs)}`
  );

  try {
    // 使用ethers.js进行验证
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);

    // 检查合约是否已部署
    const code = await provider.getCode(contractInfo.address);
    if (code === "0x") {
      throw new Error(`合约地址 ${contractInfo.address} 没有部署的代码`);
    }

    console.log(`✅ 合约代码已确认存在`);

    // 构建验证命令
    const argsString = contractInfo.constructorArgs
      .map((arg) => (typeof arg === "string" ? `"${arg}"` : arg.toString()))
      .join(" ");

    const verifyCommand = `npx hardhat verify --network sepolia ${contractInfo.address} ${argsString}`;

    console.log(`\n📝 验证命令:`);
    console.log(verifyCommand);

    // 显示手动验证信息
    console.log(`\n🌐 Etherscan 链接: ${contractInfo.etherscanUrl}`);
    console.log(`\n📋 手动验证信息:`);
    console.log(`- Contract Address: ${contractInfo.address}`);
    console.log(`- Compiler Type: Solidity (Single file)`);
    console.log(`- Compiler Version: v0.8.28+commit.93f07f62`);
    console.log(`- License: MIT`);
    console.log(
      `- Constructor Arguments: ${contractInfo.constructorArgs.join(", ")}`
    );

    return {
      success: true,
      contractName,
      address: contractInfo.address,
      verifyCommand,
      etherscanUrl: contractInfo.etherscanUrl,
    };
  } catch (error) {
    console.error(`❌ 验证 ${contractName} 失败:`, error.message);
    return {
      success: false,
      contractName,
      address: contractInfo.address,
      error: error.message,
    };
  }
}

async function main() {
  console.log("🚀 开始验证 Sepolia 测试网上的合约...");
  console.log("=".repeat(60));

  // 检查环境变量
  if (!process.env.SEPOLIA_RPC_URL) {
    console.error("❌ 缺少环境变量 SEPOLIA_RPC_URL");
    process.exit(1);
  }

  if (!process.env.ETHERSCAN_API_KEY) {
    console.warn("⚠️  缺少环境变量 ETHERSCAN_API_KEY");
    console.log("💡 建议设置 ETHERSCAN_API_KEY 以使用自动验证功能");
    console.log("   获取方式: https://etherscan.io/apis");
  }

  const results = [];

  // 验证所有合约
  for (const [contractName, contractInfo] of Object.entries(CONTRACTS)) {
    const result = await verifyContract(contractName, contractInfo);
    results.push(result);
  }

  // 显示验证结果摘要
  console.log("\n" + "=".repeat(60));
  console.log("📊 验证结果摘要:");
  console.log("=".repeat(60));

  results.forEach((result) => {
    if (result.success) {
      console.log(`✅ ${result.contractName}: 验证信息已生成`);
      console.log(`   📍 地址: ${result.address}`);
      console.log(`   🔗 Etherscan: ${result.etherscanUrl}`);
    } else {
      console.log(`❌ ${result.contractName}: 验证失败`);
      console.log(`   📍 地址: ${result.address}`);
      console.log(`   🚫 错误: ${result.error}`);
    }
  });

  // 显示验证命令
  console.log("\n" + "=".repeat(60));
  console.log("🔧 自动验证命令:");
  console.log("=".repeat(60));

  results.forEach((result) => {
    if (result.success) {
      console.log(`\n📝 ${result.contractName}:`);
      console.log(result.verifyCommand);
    }
  });

  // 显示手动验证指南
  console.log("\n" + "=".repeat(60));
  console.log("📖 手动验证指南:");
  console.log("=".repeat(60));

  console.log("\n1️⃣ 访问 Etherscan:");
  results.forEach((result) => {
    if (result.success) {
      console.log(`   ${result.contractName}: ${result.etherscanUrl}`);
    }
  });

  console.log("\n2️⃣ 点击 'Contract' 标签");
  console.log("\n3️⃣ 点击 'Verify and Publish'");
  console.log("\n4️⃣ 填写验证信息:");
  console.log("   - Compiler Type: Solidity (Single file)");
  console.log("   - Compiler Version: v0.8.28+commit.93f07f62");
  console.log("   - License: MIT");

  console.log("\n5️⃣ 上传合约源代码:");
  console.log("   - CoursePlatform: 复制 contracts/CoursePlatform.sol 的内容");
  console.log("   - JinXinToken: 复制 contracts/JinXinToken.sol 的内容");

  console.log("\n6️⃣ 填写构造函数参数:");
  results.forEach((result) => {
    if (result.success) {
      console.log(
        `   ${result.contractName}: ${CONTRACTS[
          result.contractName
        ].constructorArgs.join(", ")}`
      );
    }
  });

  console.log("\n7️⃣ 点击 'Verify and Publish' 提交");

  // 显示成功统计
  const successCount = results.filter((r) => r.success).length;
  const totalCount = results.length;

  console.log("\n" + "=".repeat(60));
  console.log(`🎯 验证完成: ${successCount}/${totalCount} 个合约准备就绪`);
  console.log("=".repeat(60));

  if (successCount === totalCount) {
    console.log("🎉 所有合约都可以进行验证！");
    console.log("💡 建议先尝试自动验证命令，如果失败再使用手动验证");
  } else {
    console.log("⚠️  部分合约验证信息生成失败，请检查合约地址和网络连接");
  }
}

// 错误处理
main()
  .then(() => {
    console.log("\n✅ 验证脚本执行完成！");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ 验证脚本执行失败:", error);

    if (error.message?.includes("network")) {
      console.log("\n💡 解决方案:");
      console.log("  - 检查 SEPOLIA_RPC_URL 是否正确");
      console.log("  - 确认网络连接正常");
    } else if (error.message?.includes("address")) {
      console.log("\n💡 解决方案:");
      console.log("  - 检查合约地址是否正确");
      console.log("  - 确认合约已成功部署");
    }

    process.exit(1);
  });
