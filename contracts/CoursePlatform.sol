// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract CoursePlatform {
    uint128 public nextCourseId;

    struct Course {
        uint128 id;
        address creator;
        string title;
        uint64 price;
        mapping(address => bool) buyers; // 记录购买者
    }

    // 课程列表
    mapping(uint128 => Course) public courses;

    // 每个课程的收益
    mapping(uint128 => uint256) public courseBalances;

    event CourseCreated(uint128 courseId, address indexed creator, string title, uint64 price);
    event CoursePurchased(uint128 courseId, address indexed buyer, uint256 amount);
    event Withdraw(uint128 courseId, address indexed creator, uint256 amount);

    /// @notice 创建课程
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

    /// @notice 购买课程
    function purchaseCourse(uint128 _courseId) external payable {
        Course storage course = courses[_courseId];
        require(course.creator != address(0), "Course does not exist");
        require(msg.value >= course.price, "Insufficient payment");
        require(!course.buyers[msg.sender], "Already purchased");

        // 标记已购买
        course.buyers[msg.sender] = true;

        // 累加到课程余额
        courseBalances[_courseId] += msg.value;

        emit CoursePurchased(_courseId, msg.sender, msg.value);
    }

    /// @notice 查询某人是否购买过课程
    function hasPurchased(uint128 _courseId, address _user) external view returns (bool) {
        return courses[_courseId].buyers[_user];
    }

    /// @notice 课程作者提现
    function withdraw(uint128 _courseId) external {
        Course storage course = courses[_courseId];
        require(msg.sender == course.creator, "Only creator can withdraw");

        uint256 amount = courseBalances[_courseId];
        require(amount > 0, "No balance");

        // 先清零再转账（避免重入攻击）
        courseBalances[_courseId] = 0;

        (bool sent, ) = payable(msg.sender).call{value: amount}("");
        require(sent, "Transfer failed");

        emit Withdraw(_courseId, msg.sender, amount);
    }
}
