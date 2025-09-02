// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title JinXinToken
 * @dev 一个可自定义小数位数的 ERC20 代币合约，支持 ETH 与代币的双向兑换
 * 
 * 主要功能：
 * - 标准 ERC20 功能：转账、余额查询、授权等
 * - 自定义小数位数：支持非标准的 18 位小数
 * - ETH 与代币双向兑换：支持用户用 ETH 购买代币或用代币换回 ETH
 * - 简化的权限控制：只有部署者可以铸造新代币和调整兑换比例
 */
contract JinXinToken is ERC20 {
    // 代币的小数位数，可以自定义（标准 ERC20 通常是 18）
    uint8 private _decimals;
    // 合约部署者地址
    address private _owner;
    
    // 兑换比例：1 ETH = _exchangeRate 个代币
    // 例如：_exchangeRate = 1000 表示 1 ETH = 1000 个代币
    uint256 private _exchangeRate;
    
    // 最小兑换数量（防止小额兑换）
    uint256 private _minExchangeAmount;
    
    // 事件：代币购买
    event TokensPurchased(address indexed buyer, uint256 ethAmount, uint256 tokenAmount);
    // 事件：代币出售
    event TokensSold(address indexed seller, uint256 tokenAmount, uint256 ethAmount);
    // 事件：兑换比例更新
    event ExchangeRateUpdated(uint256 oldRate, uint256 newRate);

    /**
     * @dev 构造函数，初始化代币的基本信息和兑换比例
     * @param name_ 代币名称（如 "JinXin Token"）
     * @param symbol_ 代币符号（如 "JXT"）
     * @param decimals_ 小数位数（通常为 18，但可以自定义）
     * @param initialSupply_ 初始供应量（以最小单位计算，如 1000 表示 1000 个代币）
     * @param exchangeRate_ 兑换比例（1 ETH = exchangeRate_ 个代币）
     */
    constructor(
        string memory name_,
        string memory symbol_,
        uint8 decimals_,
        uint256 initialSupply_,
        uint256 exchangeRate_
    ) ERC20(name_, symbol_) {
        _decimals = decimals_;
        _owner = msg.sender;
        _exchangeRate = exchangeRate_;
        _minExchangeAmount = 0.001 ether; // 最小兑换 0.001 ETH
        
        // 铸造初始供应量
        if (initialSupply_ > 0) {
            uint256 totalTokens = initialSupply_ * 10**decimals_;
            
            // 80% 的代币给部署者
            uint256 deployerTokens = (totalTokens * 80) / 100;
            _mint(msg.sender, deployerTokens);
            
            // 20% 的代币给合约，用于兑换功能
            uint256 contractTokens = totalTokens - deployerTokens;
            _mint(address(this), contractTokens);
        }
    }

    /**
     * @dev 返回代币使用的小数位数
     * @return 代币的小数位数
     */
    function decimals() public view virtual override returns (uint8) {
        return _decimals;
    }

    /**
     * @dev 用 ETH 购买代币
     * 用户发送 ETH 到合约，合约从自己的余额中转移代币给用户
     */
    function buyTokens() public payable {
        require(msg.value >= _minExchangeAmount, "JinXinToken: ETH amount too small");
        require(msg.value > 0, "JinXinToken: ETH amount must be greater than 0");
        
        // 计算代币数量：ETH数量 * 兑换比例
        uint256 tokenAmount = msg.value * _exchangeRate;
        
        // 检查合约是否有足够的代币余额
        require(balanceOf(address(this)) >= tokenAmount, "JinXinToken: insufficient token balance in contract");
        
        // 从合约转移代币给购买者
        _transfer(address(this), msg.sender, tokenAmount);
        
        // 发出购买事件
        emit TokensPurchased(msg.sender, msg.value, tokenAmount);
    }

    /**
     * @dev 出售代币换回 ETH
     * @param tokenAmount 要出售的代币数量
     */
    function sellTokens(uint256 tokenAmount) public {
        require(tokenAmount > 0, "JinXinToken: token amount must be greater than 0");
        require(balanceOf(msg.sender) >= tokenAmount, "JinXinToken: insufficient token balance");
        
        // 计算 ETH 数量：代币数量 / 兑换比例
        uint256 ethAmount = tokenAmount / _exchangeRate;
        require(ethAmount > 0, "JinXinToken: calculated ETH amount too small");
        
        // 检查合约是否有足够的 ETH 余额
        require(address(this).balance >= ethAmount, "JinXinToken: insufficient ETH balance in contract");
        
        // 从用户转移代币到合约
        _transfer(msg.sender, address(this), tokenAmount);
        
        // 发送 ETH 给用户
        (bool success, ) = payable(msg.sender).call{value: ethAmount}("");
        require(success, "JinXinToken: ETH transfer failed");
        
        // 发出出售事件
        emit TokensSold(msg.sender, tokenAmount, ethAmount);
    }

    /**
     * @dev 获取当前兑换比例
     * @return 当前兑换比例（1 ETH = 返回值 个代币）
     */
    function getExchangeRate() public view returns (uint256) {
        return _exchangeRate;
    }

    /**
     * @dev 获取最小兑换数量
     * @return 最小兑换数量（以 wei 为单位）
     */
    function getMinExchangeAmount() public view returns (uint256) {
        return _minExchangeAmount;
    }

    /**
     * @dev 更新兑换比例（仅所有者）
     * @param newRate 新的兑换比例
     */
    function updateExchangeRate(uint256 newRate) public {
        require(msg.sender == _owner, "JinXinToken: only owner can update exchange rate");
        require(newRate > 0, "JinXinToken: exchange rate must be greater than 0");
        
        uint256 oldRate = _exchangeRate;
        _exchangeRate = newRate;
        
        emit ExchangeRateUpdated(oldRate, newRate);
    }

    /**
     * @dev 更新最小兑换数量（仅所有者）
     * @param newMinAmount 新的最小兑换数量（以 wei 为单位）
     */
    function updateMinExchangeAmount(uint256 newMinAmount) public {
        require(msg.sender == _owner, "JinXinToken: only owner can update min exchange amount");
        require(newMinAmount > 0, "JinXinToken: min amount must be greater than 0");
        
        _minExchangeAmount = newMinAmount;
    }

    /**
     * @dev 铸造新代币，仅部署者可以调用
     * @param to 接收新铸造代币的地址
     * @param amount 要铸造的代币数量（以最小单位计算）
     */
    function mint(address to, uint256 amount) public {
        require(msg.sender == _owner, "JinXinToken: only owner can mint");
        _mint(to, amount);
    }

    /**
     * @dev 获取当前合约所有者地址
     * @return 合约所有者的地址
     */
    function getOwner() public view returns (address) {
        return _owner;
    }

    /**
     * @dev 转移所有权（可选功能）
     * @param newOwner 新的所有者地址
     */
    function transferOwnership(address newOwner) public {
        require(msg.sender == _owner, "JinXinToken: only owner can transfer ownership");
        require(newOwner != address(0), "JinXinToken: new owner cannot be zero address");
        _owner = newOwner;
    }

    /**
     * @dev 提取合约中的 ETH（仅所有者）
     * 用于紧急情况或合约升级
     */
    function withdrawETH() public {
        require(msg.sender == _owner, "JinXinToken: only owner can withdraw ETH");
        uint256 balance = address(this).balance;
        require(balance > 0, "JinXinToken: no ETH to withdraw");
        
        (bool success, ) = payable(_owner).call{value: balance}("");
        require(success, "JinXinToken: ETH withdrawal failed");
    }

    /**
     * @dev 接收 ETH 的回退函数
     * 允许用户直接发送 ETH 到合约地址
     */
    receive() external payable {
        // 自动调用 buyTokens 函数
        buyTokens();
    }

    /**
     * @dev 获取合约 ETH 余额
     * @return 合约当前的 ETH 余额
     */
    function getContractETHBalance() public view returns (uint256) {
        return address(this).balance;
    }
}
