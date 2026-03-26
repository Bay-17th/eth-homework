# 🕊️ Memorial NFT Gallery (추모 NFT 갤러리)

소중한 존재와의 기억을 블록체인에 영구히 간직할 수 있도록 돕는 Web3 DApp입니다. 
사랑하는 반려동물이나 잊지 못할 추억을 사진과 메시지로 남기고, 언제든 다시 꺼내볼 수 있습니다.

## ✨ 주요 기능

* **🦊 간편한 지갑 연결**: RainbowKit을 활용하여 직관적이고 깔끔한 메타마스크 지갑 연결 지원
* **✍️ 추모 NFT 발행 (Minting)**: 이름, 마지막 인사, 사진을 입력하면 블록체인에 영구적인 NFT로 기록
* **📖 기억 꺼내보기 (Gallery)**: 발행된 NFT 번호(Token ID)를 검색하여 언제든 스마트 컨트랙트에서 데이터를 불러와 열람

## 🛠️ 기술 스택 (Tech Stack)

* **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
* **Web3 & Blockchain**: Wagmi, RainbowKit, Viem
* **Smart Contract**: Solidity, Foundry
* **Image Storage**: ImgBB API

## 🚀 로컬 실행 방법 (Getting Started)

1. 패키지 설치
\`\`\`bash
npm install
# or
yarn install
\`\`\`

2. 개발 서버 실행
\`\`\`bash
npm run dev
# or
yarn dev
\`\`\`

3. 브라우저에서 접속
[http://localhost:3000](http://localhost:3000) 페이지를 열어 DApp을 확인하세요.

## 🔗 스마트 컨트랙트 정보 (Smart Contract)

* **Network**: Ethereum Sepolia Testnet
* **Contract Address**: `0xF9412F66892DC86E8e15B2a0c149d4634E2e16DD`