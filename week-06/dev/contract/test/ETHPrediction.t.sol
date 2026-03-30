// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "forge-std/Test.sol";
import "../src/EthPrediction.sol"; // 🌟 경로가 다르다면 맞게 수정 (예: ../contracts/EthPrediction.sol)
import "@pythnetwork/pyth-sdk-solidity/PythStructs.sol";

// 🌟 가짜(Mock) Pyth 네트워크 컨트랙트
contract MockPyth {
    int64 public currentPrice = 3000 * 10**8; // 초기 이더리움 가격: $3,000

    function getUpdateFee(bytes[] calldata) external pure returns (uint) {
        return 1 wei; // 가짜 오라클 업데이트 수수료 (1 wei)
    }

    function updatePriceFeeds(bytes[] calldata) external payable {
        require(msg.value >= 1 wei, "Insufficient fee");
    }

    function getPriceNoOlderThan(bytes32, uint) external view returns (PythStructs.Price memory) {
        return PythStructs.Price({
            price: currentPrice,
            conf: 0,
            expo: 8,
            publishTime: uint64(block.timestamp)
        });
    }

    // 테스트용 가격 조작 함수
    function setPrice(int64 _price) external {
        currentPrice = _price;
    }
}

contract EthPredictionTest is Test {
    EthPrediction public prediction;
    MockPyth public mockPyth;
    
    address public owner = address(1);
    address public user = address(2);
    bytes32 public dummyPriceId = keccak256("ETH/USD");
    bytes[] public dummyUpdateData; // 가짜 가격 업데이트 데이터

    function setUp() public {
        vm.startPrank(owner);
        mockPyth = new MockPyth();
        // 가짜 Pyth 주소와 가짜 ID로 컨트랙트 배포
        prediction = new EthPrediction(address(mockPyth), dummyPriceId);
        
        // 하우스 자금 10 ETH 입금
        vm.deal(owner, 10 ether);
        (bool success, ) = address(prediction).call{value: 10 ether}("");
        require(success);
        vm.stopPrank();

        // 유저에게 테스트용 1 ETH 지급
        vm.deal(user, 1 ether);
        
        // 가짜 업데이트 데이터 1개 생성
        dummyUpdateData = new bytes[](1);
        dummyUpdateData[0] = "0x1234"; 
    }

    // [테스트 1] 초기 배포 상태 및 하우스 잔고 확인
    function test_InitialState() public {
        assertEq(prediction.owner(), owner);
        assertEq(address(prediction).balance, 10 ether);
    }

    // [테스트 2] 정상 베팅 성공 여부 (수수료 포함)
    function test_PlaceBet_Success() public {
        vm.startPrank(user);
        // 베팅금 0.05 ETH + 오라클 수수료 1 wei
        prediction.placeBet{value: 0.05 ether + 1 wei}(EthPrediction.Position.UP, 1 hours, dummyUpdateData);
        
        assertEq(prediction.activeBetCount(user), 1);
        vm.stopPrank();
    }

    // [테스트 3] 최소 베팅 금액(0.01) 미만 시도 시 에러 발생
    function test_PlaceBet_Fail_BelowMinAmount() public {
        vm.startPrank(user);
        vm.expectRevert("Insufficient funds for bet + oracle fee");
        prediction.placeBet{value: 0.005 ether + 1 wei}(EthPrediction.Position.UP, 1 hours, dummyUpdateData);
        vm.stopPrank();
    }

    // [테스트 4] 동시 진행 베팅 3개 초과 시 에러 발생
    function test_PlaceBet_Fail_MaxActiveBets() public {
        vm.startPrank(user);
        prediction.placeBet{value: 0.02 ether + 1 wei}(EthPrediction.Position.UP, 1 hours, dummyUpdateData);
        prediction.placeBet{value: 0.02 ether + 1 wei}(EthPrediction.Position.DOWN, 2 hours, dummyUpdateData);
        prediction.placeBet{value: 0.02 ether + 1 wei}(EthPrediction.Position.UP, 4 hours, dummyUpdateData);
        
        vm.expectRevert("Max bets reached");
        prediction.placeBet{value: 0.02 ether + 1 wei}(EthPrediction.Position.DOWN, 8 hours, dummyUpdateData);
        vm.stopPrank();
    }

    // [테스트 5] 정산(Resolve) 승리 로직 확인
    function test_ResolveBet_Win() public {
        vm.startPrank(user);
        // $3000 일 때 UP에 0.05 ETH 베팅
        prediction.placeBet{value: 0.05 ether + 1 wei}(EthPrediction.Position.UP, 1 hours, dummyUpdateData);
        bytes32 betId = prediction.userBetIds(user, 0);
        vm.stopPrank();

        // 시간 1시간 경과 (Time Warp)
        vm.warp(block.timestamp + 1 hours + 1 seconds);

        // 가격이 $3500 로 상승
        mockPyth.setPrice(3500 * 10**8);

        // 유저 초기 잔고 저장
        uint256 balanceBefore = user.balance;

        // 정산 실행 (수수료 1 wei 동봉)
        prediction.resolveBet{value: 1 wei}(betId, dummyUpdateData);

        // 베팅액의 2배(0.1 ETH)가 들어왔는지 확인
        assertEq(user.balance, balanceBefore + 0.1 ether);
    }
}