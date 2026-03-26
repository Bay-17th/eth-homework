// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26; 

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";

contract MemorialNFT is ERC721 {
    
    uint256 public currentTokenId;

    // 추모 데이터를 담을 구조체
    struct MemorialData {
        string name;
        string message;
        string imageUrl;
        uint256 timestamp;
    }

    // 토큰 ID별 추모 데이터를 저장하는 매핑
    mapping(uint256 => MemorialData) public memorialInfo;

    
    event MemorialMinted(uint256 indexed tokenId, address indexed creator, string name);

    // 컨트랙트 이름과 심볼 설정
    constructor() ERC721("MemorialNFT", "MEM") {}

    // 3. public/external 함수 1: 추모 NFT 민팅
    function mintMemorial(string calldata name, string calldata message, string calldata imageUrl) external {
        require(bytes(name).length > 0, "Name cannot be empty");
        require(bytes(imageUrl).length > 0, "Image URL cannot be empty");

        uint256 newItemId = currentTokenId;
        
        // 구조체에 데이터 저장
        memorialInfo[newItemId] = MemorialData({
            name: name,
            message: message,
            imageUrl: imageUrl,
            timestamp: block.timestamp
        });

        // NFT 발행 (msg.sender에게 newItemId를 부여)
        _safeMint(msg.sender, newItemId);
        
        // 이벤트 발생
        emit MemorialMinted(newItemId, msg.sender, name);
        
        // 다음 사람을 위해 ID 1 증가
        currentTokenId++;
    }

    // 4. public/external 함수 2: 추모 데이터 조회
    function getMemorial(uint256 tokenId) external view returns (MemorialData memory) {
        require(tokenId < currentTokenId, "Token does not exist");
        return memorialInfo[tokenId];
    }

    // (SBT 구현): 전송 불가 로직 (OpenZeppelin v5 기준)
    // NFT가 이동할 때마다 실행되는 내부 함수를 덮어써서(override) 전송을 막습니다.
    function _update(address to, uint256 tokenId, address auth) internal virtual override returns (address) {
        address from = _ownerOf(tokenId);
        
        // from이 0번 주소면 새로 발행(Minting)하는 것이고, to가 0번이면 소각(Burning)하는 것입니다.
        // 발행과 소각은 허용하되, 유저 간 전송은 막아버립니다.
        require(from == address(0) || to == address(0), "Memorial NFT is Soulbound and cannot be transferred");
        
        return super._update(to, tokenId, auth);
    }
}