// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title MilestoneFunding - 마일스톤 기반 크라우드펀딩
/// @notice 펀딩 금액을 한 번에 주지 않고, 마일스톤마다 후원자 투표로 자금을 릴리즈합니다.
/// @dev CEI 패턴 적용. 하나의 컨트랙트 = 하나의 프로젝트.
contract MilestoneFunding {
    // ============================================================
    // 열거형 (Enums)
    // ============================================================

    enum ProjectState { Funding, Active, Completed, Failed }
    enum MilestoneState { Pending, Voting, Approved, Rejected }

    // ============================================================
    // 구조체 (Structs)
    // ============================================================

    struct Milestone {
        string description;
        uint256 percentage;
        MilestoneState state;
        uint256 votingDeadline;
        uint256 approveVotes;
        uint256 rejectVotes;
    }

    // ============================================================
    // 상태 변수 (State Variables)
    // ============================================================

    address public creator;
    uint256 public goal;
    uint256 public deadline;
    uint256 public totalFunded;
    uint256 public totalReleased;
    ProjectState public state;

    Milestone[] public milestones;
    uint256 public currentMilestone;

    mapping(address => uint256) public contributions;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(address => bool) public hasRefunded;

    uint256 public constant VOTING_DURATION = 3 days;

    // ============================================================
    // 이벤트 (Events)
    // ============================================================

    event ProjectCreated(address indexed creator, uint256 goal, uint256 deadline, uint256 milestoneCount);
    event Funded(address indexed funder, uint256 amount);
    event FundingCompleted(uint256 totalFunded);
    event MilestoneSubmitted(uint256 indexed milestoneIndex);
    event Voted(address indexed funder, uint256 indexed milestoneIndex, bool approve, uint256 weight);
    event MilestoneApproved(uint256 indexed milestoneIndex, uint256 amountReleased);
    event MilestoneRejected(uint256 indexed milestoneIndex);
    event FundsReleased(address indexed creator, uint256 amount);
    event Refunded(address indexed funder, uint256 amount);

    // ============================================================
    // 생성자 (Constructor)
    // ============================================================

    /// @param _creator 프로젝트 크리에이터 주소
    /// @param _goal 목표 금액 (wei)
    /// @param _deadline 펀딩 마감 시각 (timestamp)
    /// @param _descriptions 마일스톤 설명 배열
    /// @param _percentages 마일스톤별 자금 비율 (합계 100)
    constructor(
        address _creator,
        uint256 _goal,
        uint256 _deadline,
        string[] memory _descriptions,
        uint256[] memory _percentages
    ) {
        require(_creator != address(0), "Invalid creator");
        require(_goal > 0, "Goal must be > 0");
        require(_deadline > block.timestamp, "Deadline must be future");
        require(_descriptions.length == _percentages.length, "Length mismatch");
        require(_descriptions.length > 0, "Need at least 1 milestone");

        uint256 totalPct;
        for (uint256 i = 0; i < _percentages.length; i++) {
            require(_percentages[i] > 0, "Percentage must be > 0");
            totalPct += _percentages[i];
        }
        require(totalPct == 100, "Percentages must sum to 100");

        creator = _creator;
        goal = _goal;
        deadline = _deadline;
        state = ProjectState.Funding;

        for (uint256 i = 0; i < _descriptions.length; i++) {
            milestones.push(Milestone({
                description: _descriptions[i],
                percentage: _percentages[i],
                state: MilestoneState.Pending,
                votingDeadline: 0,
                approveVotes: 0,
                rejectVotes: 0
            }));
        }

        emit ProjectCreated(msg.sender, _goal, _deadline, _descriptions.length);
    }

    // ============================================================
    // 쓰기 함수 (State-Changing Functions)
    // ============================================================

    /// @notice ETH를 후원합니다
    function fund() external payable {
        require(state == ProjectState.Funding, "Not in funding phase");
        require(block.timestamp < deadline, "Funding deadline passed");
        require(msg.value > 0, "Must send ETH");
        require(msg.sender != creator, "Creator cannot fund own project");

        contributions[msg.sender] += msg.value;
        totalFunded += msg.value;

        emit Funded(msg.sender, msg.value);

        if (totalFunded >= goal) {
            state = ProjectState.Active;
            emit FundingCompleted(totalFunded);
        }
    }

    /// @notice 크리에이터가 현재 마일스톤 완료를 제출합니다
    function submitMilestone() external {
        require(msg.sender == creator, "Only creator");
        require(state == ProjectState.Active, "Not active");
        require(milestones[currentMilestone].state == MilestoneState.Pending, "Milestone not pending");

        milestones[currentMilestone].state = MilestoneState.Voting;
        milestones[currentMilestone].votingDeadline = block.timestamp + VOTING_DURATION;

        emit MilestoneSubmitted(currentMilestone);
    }

    /// @notice 후원자가 현재 마일스톤에 찬성/반대 투표합니다
    /// @param approve true = 찬성, false = 반대
    function vote(bool approve) external {
        require(state == ProjectState.Active, "Not active");
        require(milestones[currentMilestone].state == MilestoneState.Voting, "Not in voting");
        require(contributions[msg.sender] > 0, "Not a funder");
        require(!hasVoted[currentMilestone][msg.sender], "Already voted");
        require(block.timestamp < milestones[currentMilestone].votingDeadline, "Voting ended");

        hasVoted[currentMilestone][msg.sender] = true;
        uint256 weight = contributions[msg.sender];

        if (approve) {
            milestones[currentMilestone].approveVotes += weight;
        } else {
            milestones[currentMilestone].rejectVotes += weight;
        }

        emit Voted(msg.sender, currentMilestone, approve, weight);
    }

    /// @notice 투표 기간 종료 후 마일스톤 결과를 확정합니다
    function finalizeMilestone() external {
        require(state == ProjectState.Active, "Not active");
        Milestone storage ms = milestones[currentMilestone];
        require(ms.state == MilestoneState.Voting, "Not in voting");
        require(block.timestamp >= ms.votingDeadline, "Voting not ended");

        if (ms.approveVotes > ms.rejectVotes) {
            // Checks-Effects-Interactions
            ms.state = MilestoneState.Approved;
            uint256 amount = (goal * ms.percentage) / 100;
            totalReleased += amount;

            bool isLast = currentMilestone == milestones.length - 1;
            if (isLast) {
                state = ProjectState.Completed;
                amount = address(this).balance; // 마지막엔 잔액 전부 (반올림 오차 방지)
            }
            currentMilestone++;

            emit MilestoneApproved(currentMilestone - 1, amount);

            (bool success, ) = creator.call{value: amount}("");
            require(success, "Transfer failed");

            emit FundsReleased(creator, amount);
        } else {
            ms.state = MilestoneState.Rejected;
            state = ProjectState.Failed;

            emit MilestoneRejected(currentMilestone);
        }
    }

    /// @notice 실패한 프로젝트에서 후원자가 환불을 청구합니다
    function claimRefund() external {
        // Checks
        bool fundingFailed = (state == ProjectState.Funding && block.timestamp >= deadline && totalFunded < goal);
        bool milestoneRejected = (state == ProjectState.Failed);
        require(fundingFailed || milestoneRejected, "Refund not available");
        require(contributions[msg.sender] > 0, "No contribution");
        require(!hasRefunded[msg.sender], "Already refunded");

        uint256 refundAmount;
        if (fundingFailed) {
            refundAmount = contributions[msg.sender];
        } else {
            uint256 remainingPool = totalFunded - totalReleased;
            refundAmount = (contributions[msg.sender] * remainingPool) / totalFunded;
        }

        // Effects
        hasRefunded[msg.sender] = true;

        // Interactions
        (bool success, ) = msg.sender.call{value: refundAmount}("");
        require(success, "Transfer failed");

        emit Refunded(msg.sender, refundAmount);
    }

    // ============================================================
    // 읽기 함수 (View Functions)
    // ============================================================

    /// @notice 프로젝트 요약 정보를 반환합니다
    function getProjectInfo()
        external
        view
        returns (
            address _creator,
            uint256 _goal,
            uint256 _deadline,
            uint256 _totalFunded,
            uint256 _totalReleased,
            ProjectState _state,
            uint256 _currentMilestone,
            uint256 _milestoneCount
        )
    {
        return (creator, goal, deadline, totalFunded, totalReleased, state, currentMilestone, milestones.length);
    }

    /// @notice 특정 마일스톤 정보를 반환합니다
    function getMilestone(uint256 index)
        external
        view
        returns (
            string memory description,
            uint256 percentage,
            MilestoneState milestoneState,
            uint256 votingDeadline,
            uint256 approveVotes,
            uint256 rejectVotes
        )
    {
        require(index < milestones.length, "Invalid index");
        Milestone storage ms = milestones[index];
        return (ms.description, ms.percentage, ms.state, ms.votingDeadline, ms.approveVotes, ms.rejectVotes);
    }

    /// @notice 마일스톤 개수를 반환합니다
    function getMilestoneCount() external view returns (uint256) {
        return milestones.length;
    }
}
