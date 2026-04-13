// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test, console} from "forge-std/Test.sol";
import {MilestoneFunding} from "../src/MilestoneFunding.sol";

/// @title MilestoneFundingTest
/// @notice 마일스톤 크라우드펀딩 컨트랙트 테스트
contract MilestoneFundingTest is Test {
    // ============================================================
    // 상태 변수
    // ============================================================

    MilestoneFunding public project;

    address public creator = makeAddr("creator");
    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");
    address public charlie = makeAddr("charlie");

    uint256 public constant GOAL = 10 ether;
    uint256 public constant FUNDING_DURATION = 7 days;

    // ============================================================
    // 이벤트 (검증용)
    // ============================================================

    event Funded(address indexed funder, uint256 amount);
    event FundingCompleted(uint256 totalFunded);
    event MilestoneSubmitted(uint256 indexed milestoneIndex);
    event Voted(address indexed funder, uint256 indexed milestoneIndex, bool approve, uint256 weight);
    event MilestoneApproved(uint256 indexed milestoneIndex, uint256 amountReleased);
    event MilestoneRejected(uint256 indexed milestoneIndex);
    event Refunded(address indexed funder, uint256 amount);

    // ============================================================
    // setUp
    // ============================================================

    function setUp() public {
        string[] memory descriptions = new string[](3);
        descriptions[0] = "Prototype";
        descriptions[1] = "Beta";
        descriptions[2] = "Launch";

        uint256[] memory percentages = new uint256[](3);
        percentages[0] = 30;
        percentages[1] = 30;
        percentages[2] = 40;

        vm.prank(creator);
        project = new MilestoneFunding(
            creator,
            GOAL,
            block.timestamp + FUNDING_DURATION,
            descriptions,
            percentages
        );

        vm.deal(alice, 20 ether);
        vm.deal(bob, 20 ether);
        vm.deal(charlie, 20 ether);
    }

    // ============================================================
    // 헬퍼 함수
    // ============================================================

    /// @dev 프로젝트를 Active 상태까지 진행 (Alice 6 ETH, Bob 4 ETH)
    function _fundProject() internal {
        vm.prank(alice);
        project.fund{value: 6 ether}();
        vm.prank(bob);
        project.fund{value: 4 ether}();
    }

    /// @dev 마일스톤 제출 + 과반 찬성 + 확정까지 진행
    function _approveMilestone() internal {
        vm.prank(creator);
        project.submitMilestone();

        vm.prank(alice);
        project.vote(true);
        vm.prank(bob);
        project.vote(true);

        vm.warp(block.timestamp + project.VOTING_DURATION());
        project.finalizeMilestone();
    }

    // ============================================================
    // 펀딩 테스트
    // ============================================================

    /// @notice 후원 시 기여금이 올바르게 기록되는지 확인
    function test_Fund_UpdatesContribution() public {
        // Arrange & Act
        vm.prank(alice);
        project.fund{value: 3 ether}();

        // Assert
        assertEq(project.contributions(alice), 3 ether, "Contribution should be recorded");
        assertEq(project.totalFunded(), 3 ether, "Total funded should update");
    }

    /// @notice 목표 달성 시 Active 상태로 전환되는지 확인
    function test_Fund_TransitionsToActiveWhenGoalMet() public {
        // Arrange & Act
        _fundProject();

        // Assert
        assertEq(uint256(project.state()), uint256(MilestoneFunding.ProjectState.Active));
        assertEq(project.totalFunded(), 10 ether);
    }

    /// @notice Funded 이벤트가 발생하는지 확인
    function test_Fund_EmitsEvent() public {
        vm.expectEmit(true, false, false, true);
        emit Funded(alice, 5 ether);

        vm.prank(alice);
        project.fund{value: 5 ether}();
    }

    // ============================================================
    // 마일스톤 제출 테스트
    // ============================================================

    /// @notice 크리에이터가 마일스톤을 제출하면 Voting 상태로 전환
    function test_SubmitMilestone_SetsVotingState() public {
        // Arrange
        _fundProject();

        // Act
        vm.prank(creator);
        project.submitMilestone();

        // Assert
        (, , MilestoneFunding.MilestoneState msState, uint256 votingDeadline, , ) = project.getMilestone(0);
        assertEq(uint256(msState), uint256(MilestoneFunding.MilestoneState.Voting));
        assertGt(votingDeadline, 0, "Voting deadline should be set");
    }

    // ============================================================
    // 투표 & 확정 테스트
    // ============================================================

    /// @notice 과반 찬성 시 마일스톤 승인 및 자금 릴리즈
    function test_Vote_AndFinalize_ApproveMilestone() public {
        // Arrange
        _fundProject();

        vm.prank(creator);
        project.submitMilestone();

        // Act: 투표
        vm.prank(alice);
        project.vote(true); // 6 ETH 가중치
        vm.prank(bob);
        project.vote(true); // 4 ETH 가중치

        // 투표 기간 종료 후 확정
        vm.warp(block.timestamp + project.VOTING_DURATION());

        uint256 creatorBalanceBefore = creator.balance;
        project.finalizeMilestone();

        // Assert
        (, , MilestoneFunding.MilestoneState msState, , , ) = project.getMilestone(0);
        assertEq(uint256(msState), uint256(MilestoneFunding.MilestoneState.Approved));
        assertEq(creator.balance - creatorBalanceBefore, 3 ether, "Creator should receive 30% of 10 ETH");
        assertEq(project.currentMilestone(), 1, "Should advance to next milestone");
    }

    /// @notice 과반 반대 시 마일스톤 거부 및 프로젝트 실패
    function test_Vote_AndFinalize_RejectMilestone() public {
        // Arrange
        _fundProject();

        vm.prank(creator);
        project.submitMilestone();

        // Act: Alice 반대 (6 ETH) > Bob 찬성 (4 ETH)
        vm.prank(alice);
        project.vote(false);
        vm.prank(bob);
        project.vote(true);

        vm.warp(block.timestamp + project.VOTING_DURATION());
        project.finalizeMilestone();

        // Assert
        (, , MilestoneFunding.MilestoneState msState, , , ) = project.getMilestone(0);
        assertEq(uint256(msState), uint256(MilestoneFunding.MilestoneState.Rejected));
        assertEq(uint256(project.state()), uint256(MilestoneFunding.ProjectState.Failed));
    }

    // ============================================================
    // 환불 테스트
    // ============================================================

    /// @notice 마일스톤 거부 후 후원자가 비례 환불을 받는지 확인
    function test_ClaimRefund_AfterMilestoneRejection() public {
        // Arrange: 펀딩 완료 → 마일스톤 0 승인 (3 ETH 릴리즈) → 마일스톤 1 거부
        _fundProject();
        _approveMilestone(); // milestone 0 approved, 3 ETH to creator

        // 마일스톤 1 제출 및 거부
        vm.prank(creator);
        project.submitMilestone();

        vm.prank(alice);
        project.vote(false); // 6 ETH 가중치로 반대
        // Bob 미투표 → 0 approve vs 6 reject → 거부

        vm.warp(block.timestamp + project.VOTING_DURATION());
        project.finalizeMilestone();

        // Assert: 프로젝트 실패, 남은 7 ETH 비례 환불
        assertEq(uint256(project.state()), uint256(MilestoneFunding.ProjectState.Failed));

        // Act: Alice 환불 (6/10 * 7 = 4.2 ETH)
        uint256 aliceBefore = alice.balance;
        vm.prank(alice);
        project.claimRefund();
        assertEq(alice.balance - aliceBefore, 4.2 ether, "Alice should get 60% of remaining 7 ETH");

        // Act: Bob 환불 (4/10 * 7 = 2.8 ETH)
        uint256 bobBefore = bob.balance;
        vm.prank(bob);
        project.claimRefund();
        assertEq(bob.balance - bobBefore, 2.8 ether, "Bob should get 40% of remaining 7 ETH");
    }

    /// @notice 펀딩 마감 후 목표 미달 시 전액 환불
    function test_ClaimRefund_AfterDeadlineExpiry() public {
        // Arrange: 목표 미달
        vm.prank(alice);
        project.fund{value: 3 ether}();

        // 마감 시간 경과
        vm.warp(block.timestamp + FUNDING_DURATION);

        // Act
        uint256 aliceBefore = alice.balance;
        vm.prank(alice);
        project.claimRefund();

        // Assert
        assertEq(alice.balance - aliceBefore, 3 ether, "Should get full refund");
    }

    /// @notice CEI 패턴으로 재진입 공격 방지 확인
    function test_RevertWhen_ReentrancyOnClaimRefund() public {
        // Arrange: 공격자 컨트랙트로 펀딩
        ReentrancyAttacker attacker = new ReentrancyAttacker(address(project));
        vm.deal(address(attacker), 20 ether);

        vm.prank(address(attacker));
        project.fund{value: 5 ether}();
        vm.prank(bob);
        project.fund{value: 5 ether}(); // 목표 달성

        // 마일스톤 0 제출 → 거부 (Bob만 투표, 반대)
        vm.prank(creator);
        project.submitMilestone();
        vm.prank(bob);
        project.vote(false);

        vm.warp(block.timestamp + project.VOTING_DURATION());
        project.finalizeMilestone();

        // Act: 공격자가 재진입 시도
        uint256 vaultBefore = address(project).balance;
        attacker.attackRefund();

        // Assert: 공격자는 자기 몫(5 ETH)만 받음
        assertEq(
            address(attacker).balance,
            20 ether, // 20 (deal) - 5 (fund) + 5 (refund)
            "Attacker should only get their share"
        );
        assertEq(
            address(project).balance,
            vaultBefore - 5 ether,
            "Contract should only release attacker's share"
        );
    }
}

/// @dev 재진입 공격을 시뮬레이션하는 컨트랙트
contract ReentrancyAttacker {
    MilestoneFunding public target;
    uint256 public attackCount;

    constructor(address _target) {
        target = MilestoneFunding(_target);
    }

    function fundProject() external payable {
        target.fund{value: msg.value}();
    }

    function attackRefund() external {
        target.claimRefund();
    }

    receive() external payable {
        if (attackCount < 3) {
            attackCount++;
            try target.claimRefund() {} catch {}
        }
    }
}
