// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Test, console} from "forge-std/Test.sol";
import {MemorialNFT} from "../src/MemorialNFT.sol";

contract MemorialNFTTest is Test {
    MemorialNFT public nft;
    
    // 테스트에 사용할 가짜 지갑 주소 2개 생성
    address public user1 = makeAddr("user1");
    address public user2 = makeAddr("user2");

    event MemorialMinted(uint256 indexed tokenId, address indexed creator, string name);

    // setUp()은 모든 테스트가 실행되기 전에 매번 처음으로 실행되는 함수
    function setUp() public {
        nft = new MemorialNFT();
    }

    // ✅ 테스트 1: 배포 직후 초기 상태 확인
    function test_InitialState() public view {
        assertEq(nft.currentTokenId(), 0); // 처음 발급될 NFT의 ID는 0
    }

    // ✅ 테스트 2: 정상적으로 민팅이 되는지 확인
    function test_MintMemorial() public {
        vm.startPrank(user1); // user1 지갑으로 접속한 척 시작
        
        nft.mintMemorial("Bobi", "Miss you forever", "https://image.com/bobi.jpg");
        
        assertEq(nft.currentTokenId(), 1); // ID가 1로 늘어났는지 확인
        assertEq(nft.ownerOf(0), user1);   // 0번 NFT의 주인이 user1인지 확인
        
        // 저장된 데이터가 정확한지 확인
        MemorialNFT.MemorialData memory data = nft.getMemorial(0);
        assertEq(data.name, "Bobi");
        assertEq(data.message, "Miss you forever");
        assertEq(data.imageUrl, "https://image.com/bobi.jpg");
        
        vm.stopPrank(); // user1 접속 종료
    }

    // ✅ 테스트 3: 민팅 시에 이벤트(알림)가 잘 터지는지 확인
    function test_MintEmitsEvent() public {
        vm.startPrank(user1);
        
        // 다음 줄에서 특정 이벤트가 발생할 것을 기대한다(expectEmit)고 선언
        vm.expectEmit(true, true, false, true);
        emit MemorialMinted(0, user1, "Bobi");
        
        // 실제로 민팅 함수 실행
        nft.mintMemorial("Bobi", "Miss you", "https://url.com");
        
        vm.stopPrank();
    }

    // ✅ 테스트 4 : 남에게 전송하려 할 때 에러를 뱉는지 확인 (SBT 기능)
    function test_RevertIf_Transfer() public {
        vm.startPrank(user1);
        nft.mintMemorial("Bobi", "Miss you", "https://url.com");
        
        // 다음 줄에서 에러(Revert)가 날 것을 기대한다고 선언 (에러 메시지가 정확히 일치해야 함)
        vm.expectRevert("Memorial NFT is Soulbound and cannot be transferred");
        
        // user1이 user2에게 NFT 전송을 시도
        nft.transferFrom(user1, user2, 0); 
        
        vm.stopPrank();
    }

    // ✅ 테스트 5: 이름을 빈칸으로 넣고 민팅하려 할 때 에러를 뱉는지 확인
    function test_RevertIf_EmptyName() public {
        vm.startPrank(user1);
        
        vm.expectRevert("Name cannot be empty");
        // 이름을 빈칸으로 넘김
        nft.mintMemorial("", "Miss you", "https://url.com");
        
        vm.stopPrank();
    }
}