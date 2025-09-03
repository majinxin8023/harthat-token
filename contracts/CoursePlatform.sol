// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

// 导入ERC20接口
interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function allowance(address owner, address spender) external view returns (uint256);
    function decimals() external view returns (uint8);
}

/**
 * @title 课程平台合约
 * @dev 支持使用JXT代币购买课程的智能合约
 * @author 金鑫
 */
contract CoursePlatform {
    // 下一个课程ID
    uint128 public nextCourseId;
    
    // JXT代币合约地址
    address public immutable jxtToken;

    /**
     * @dev 课程结构体
     */
    struct Course {
        uint128 id;           // 课程ID
        address creator;      // 课程创建者
        string title;         // 课程标题
        uint64 price;         // 课程价格（JXT代币数量）
        mapping(address => bool) buyers; // 记录购买者
    }

    // 课程列表映射
    mapping(uint128 => Course) public courses;

    // 每个课程的收益（JXT代币数量）
    mapping(uint128 => uint256) public courseBalances;

    // 事件定义
    event CourseCreated(uint128 courseId, address indexed creator, string title, uint64 price);
    event CoursePurchased(uint128 courseId, address indexed buyer, uint256 amount);
    event Withdraw(uint128 courseId, address indexed creator, uint256 amount);

    /**
     * @dev 构造函数
     * @param _jxtToken JXT代币合约地址
     */
    constructor(address _jxtToken) {
        require(_jxtToken != address(0), "Invalid JXT token address");
        jxtToken = _jxtToken;
    }

    /**
     * @notice 创建新课程
     * @dev 任何人都可以创建课程，需要支付一定的JXT代币作为押金
     * @param _title 课程标题
     * @param _price 课程价格（JXT代币数量）
     */
    function createCourse(string memory _title, uint64 _price) external {
        require(_price > 0, "Price must be > 0");

        Course storage course = courses[nextCourseId];
        course.id = nextCourseId;
        course.creator = msg.sender;
        course.title = _title;
        course.price = _price;

        emit CourseCreated(nextCourseId, msg.sender, _title, _price);

        nextCourseId++;
    }

    /**
     * @notice 使用JXT代币购买课程
     * @dev 从用户的授权额度中扣除JXT代币来购买课程
     * @param _courseId 课程ID
     */
    function purchaseCourse(uint128 _courseId) external {
        Course storage course = courses[_courseId];
        require(course.creator != address(0), "Course does not exist");
        require(!course.buyers[msg.sender], "Already purchased");

        // 获取JXT代币的小数位数
        IERC20 token = IERC20(jxtToken);
        uint8 tokenDecimals = token.decimals();
        
        // 获取课程价格（转换为正确的精度）
        uint256 coursePrice = uint256(course.price) * 10**tokenDecimals;
        
        // 检查用户是否有足够的JXT代币余额
        require(token.balanceOf(msg.sender) >= coursePrice, "Insufficient JXT balance");
        
        // 检查用户是否授权了足够的JXT代币给合约
        require(token.allowance(msg.sender, address(this)) >= coursePrice, "Insufficient JXT allowance");

        // 从用户账户转移JXT代币到合约
        require(token.transferFrom(msg.sender, address(this), coursePrice), "JXT transfer failed");

        // 标记用户已购买此课程
        course.buyers[msg.sender] = true;

        // 累加到课程余额
        courseBalances[_courseId] += coursePrice;

        emit CoursePurchased(_courseId, msg.sender, coursePrice);
    }

    /**
     * @notice 查询用户是否购买过指定课程
     * @dev 检查用户是否已经购买过某个课程
     * @param _courseId 课程ID
     * @param _user 用户地址
     * @return 是否已购买
     */
    function hasPurchased(uint128 _courseId, address _user) external view returns (bool) {
        return courses[_courseId].buyers[_user];
    }

    /**
     * @notice 课程作者提取收益
     * @dev 只有课程创建者可以提取该课程的收益（JXT代币）
     * @param _courseId 课程ID
     */
    function withdraw(uint128 _courseId) external {
        Course storage course = courses[_courseId];
        require(msg.sender == course.creator, "Only creator can withdraw");

        uint256 amount = courseBalances[_courseId];
        require(amount > 0, "No balance");

        // 先清零再转账（避免重入攻击）
        courseBalances[_courseId] = 0;

        // 转移JXT代币给课程创建者
        IERC20 token = IERC20(jxtToken);
        require(token.transfer(msg.sender, amount), "JXT transfer failed");

        emit Withdraw(_courseId, msg.sender, amount);
    }

    /**
     * @notice 获取课程信息
     * @dev 返回课程的基本信息
     * @param _courseId 课程ID
     * @return id 课程ID
     * @return creator 创建者地址
     * @return title 课程标题
     * @return price 课程价格
     */
    function getCourse(uint128 _courseId) external view returns (
        uint128 id,
        address creator,
        string memory title,
        uint64 price
    ) {
        Course storage course = courses[_courseId];
        require(course.creator != address(0), "Course does not exist");
        
        return (course.id, course.creator, course.title, course.price);
    }

    /**
     * @notice 获取课程收益
     * @dev 返回指定课程的累计收益
     * @param _courseId 课程ID
     * @return 课程收益（JXT代币数量）
     */
    function getCourseBalance(uint128 _courseId) external view returns (uint256) {
        return courseBalances[_courseId];
    }
}
