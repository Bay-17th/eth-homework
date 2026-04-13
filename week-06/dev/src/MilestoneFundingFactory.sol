// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {MilestoneFunding} from "./MilestoneFunding.sol";

/// @title MilestoneFundingFactory - 프로젝트 생성 및 목록 관리
/// @notice 누구나 마일스톤 크라우드펀딩 프로젝트를 생성할 수 있습니다.
contract MilestoneFundingFactory {
    // ============================================================
    // 상태 변수
    // ============================================================

    address[] public projects;
    mapping(address => address[]) public creatorProjects;

    // ============================================================
    // 이벤트
    // ============================================================

    event ProjectCreated(address indexed project, address indexed creator, uint256 goal, uint256 deadline);

    // ============================================================
    // 쓰기 함수
    // ============================================================

    /// @notice 새 크라우드펀딩 프로젝트를 생성합니다
    /// @param _goal 목표 금액 (wei)
    /// @param _deadline 펀딩 마감 시각 (timestamp)
    /// @param _descriptions 마일스톤 설명 배열
    /// @param _percentages 마일스톤별 자금 비율 (합계 100)
    /// @return 생성된 프로젝트 컨트랙트 주소
    function createProject(
        uint256 _goal,
        uint256 _deadline,
        string[] memory _descriptions,
        uint256[] memory _percentages
    ) external returns (address) {
        MilestoneFunding project = new MilestoneFunding(
            msg.sender,
            _goal,
            _deadline,
            _descriptions,
            _percentages
        );

        address addr = address(project);
        projects.push(addr);
        creatorProjects[msg.sender].push(addr);

        emit ProjectCreated(addr, msg.sender, _goal, _deadline);

        return addr;
    }

    // ============================================================
    // 읽기 함수
    // ============================================================

    /// @notice 전체 프로젝트 목록을 반환합니다
    function getProjects() external view returns (address[] memory) {
        return projects;
    }

    /// @notice 전체 프로젝트 수를 반환합니다
    function getProjectCount() external view returns (uint256) {
        return projects.length;
    }

    /// @notice 특정 크리에이터의 프로젝트 목록을 반환합니다
    function getCreatorProjects(address _creator) external view returns (address[] memory) {
        return creatorProjects[_creator];
    }
}
