// bot.js 전체 코드 수정본
const { ethers } = require("ethers");
const axios = require("axios"); // Pyth API 호출용
require("dotenv").config();

const RPC_URL = process.env.SEPOLIA_RPC_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS; // 로그에 찍힌 컨트랙트 주소
const ABI = [
  "function getAllBetIds() view returns (bytes32[])",
  "function bets(bytes32) view returns (bytes32,address,uint256,uint8,int64,uint256,uint256,bool)",
  "function resolveBet(bytes32 _betId, bytes[] calldata priceUpdateData) payable"
];

const provider = new ethers.JsonRpcProvider(RPC_URL);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);

// Pyth VAA 데이터 가져오는 헬퍼 함수
async function getPythUpdateData() {
  const reqId = "0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace";
  try {
    const response = await axios.get(`https://hermes.pyth.network/v2/updates/price/latest?ids[]=${reqId}`);
    // 반환된 16진수 배열 형태 데이터 그대로 사용
    return response.data.binary.data;
  } catch (error) {
    console.error("Pyth 데이터 가져오기 실패:", error.message);
    return [];
  }
}

async function autoResolve() {
    console.log("🤖 봇 스캔 중...");
    
    try {
        const allBetIds = await contract.getAllBetIds();
        const currentTimestamp = Math.floor(Date.now() / 1000);

        for (const id of allBetIds) {
            const bet = await contract.bets(id);
            const amount = bet[2];
            const startTime = Number(bet[5]);
            const duration = Number(bet[6]);
            const resolved = bet[7];

            if (!resolved && amount > 0n && currentTimestamp >= startTime + duration) {
                console.log(`🚀 발견! 정산 시도: ${id}`);
                
                // 🌟 추가된 부분: Pyth VAA 데이터를 가져옵니다.
                const priceUpdateData = await getPythUpdateData();
                const priceUpdateDataHex = priceUpdateData.map(d => "0x" + d); // 0x 포맷으로 변환

                if (priceUpdateDataHex.length === 0) {
                    console.log("⚠️ Pyth 데이터가 없어 다음 턴으로 미룹니다.");
                    continue;
                }

                const tx = await contract.resolveBet(id, priceUpdateDataHex, {
                    value: ethers.parseEther("0.0001"), // Pyth 오라클 수수료
                    gasLimit: 1000000 // 넉넉한 가스 리미트
                });
                
                await tx.wait();
                console.log(`✅ 정산 완료: ${tx.hash}`);
            }
        }
    } catch (error) {
        console.error("❌ 정산 트랜잭션 실패:", error.shortMessage || error.message);
    }
}

setInterval(autoResolve, 15000); // 15초마다 실행