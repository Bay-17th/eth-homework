"use client";

import { useState, useEffect, useRef } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { 
  useAccount, 
  useReadContract, 
  useWriteContract, 
  useBlock, 
  useBalance, 
  usePublicClient 
} from 'wagmi';
import { parseEther, formatEther, toHex } from 'viem';
import { PriceServiceConnection } from '@pythnetwork/pyth-common-js';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../constants'; // 🌟 새로운 컨트랙트 주소/ABI로 꼭 업데이트하세요!

// 🔗 Pyth 네트워크 설정
const PYTH_ETH_USD_ID = "0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace";
const HERMES_URL = "https://hermes.pyth.network";

// 🔧 유틸리티 함수
const base64ToHex = (base64) => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return toHex(bytes);
};

const truncateHash = (hash) => {
  if (!hash) return "";
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
};

// 🎲 개별 베팅 아이템 컴포넌트
// 🎲 개별 베팅 아이템 컴포넌트 (종료 시간 추가 버전)
function BetItem({ betId }) {
  const { data: bet } = useReadContract({
    address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'bets', args: [betId], watch: true,
  });

  const { writeContract, isPending } = useWriteContract();
  const { data: block } = useBlock({ watch: true });
  const [isFetchingPyth, setIsFetchingPyth] = useState(false);

  if (!bet || bet[2] === 0n) return null;

  const [id, user, amount, position, startPrice, endPrice, startTime, duration, resolved] = bet;
  
  const posText = position === 1 ? "UP 🚀" : "DOWN 📉";
  const currentTimestamp = block?.timestamp ? Number(block.timestamp) : Math.floor(Date.now() / 1000);
  const isTimeUp = currentTimestamp >= Number(startTime) + Number(duration);

  // ⏱️ 시간 계산
  const startDate = new Date(Number(startTime) * 1000).toLocaleString();
  const endDate = new Date((Number(startTime) + Number(duration)) * 1000).toLocaleString();

  const getResultUI = () => {
    if (!resolved) return null;
    if (endPrice === startPrice) {
      return <span style={{ color: '#f39c12', fontWeight: 'bold', fontSize: '16px' }}>🤝 DRAW (원금 반환됨)</span>;
    }
    const isWin = (position === 1 && endPrice > startPrice) || (position === 0 && endPrice < startPrice);
    if (isWin) {
      return (
        <div style={{ color: '#2ecc71', animation: 'pulse 1s infinite' }}>
          <span style={{ fontWeight: 'bold', fontSize: '20px' }}>🎉 WIN!</span><br/>
          <span style={{ fontSize: '13px' }}>+{Number(formatEther(amount)).toFixed(4)} ETH 수익</span>
        </div>
      );
    } else {
      return (
        <div style={{ color: '#e74c3c' }}>
          <span style={{ fontWeight: 'bold', fontSize: '20px' }}>😢 LOSE</span><br/>
          <span style={{ fontSize: '13px' }}>-{Number(formatEther(amount)).toFixed(4)} ETH 손실</span>
        </div>
      );
    }
  };

  const handleResolve = async () => {
    try {
      setIsFetchingPyth(true);
      const connection = new PriceServiceConnection(HERMES_URL);
      const reqId = PYTH_ETH_USD_ID.replace("0x", ""); 
      const vaas = await connection.getLatestVaas([reqId]);
      const priceUpdateData = vaas.map(base64ToHex); 
      setIsFetchingPyth(false);

      writeContract({
        address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'resolveBet',
        args: [id, priceUpdateData], value: parseEther("0.0001"), gas: 1000000n, 
      });
    } catch (error) {
      setIsFetchingPyth(false);
      alert("오라클 데이터를 가져오지 못했습니다.");
    }
  };

  return (
    <div style={{ 
      border: `1px solid ${resolved ? '#e0e0e0' : '#eaeaea'}`, 
      padding: '22px', margin: '14px 0', borderRadius: '18px', 
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
      backgroundColor: resolved ? '#fafafa' : '#ffffff',
      boxShadow: resolved ? 'none' : '0 4px 15px rgba(0,0,0,0.04)',
      transition: 'all 0.3s ease'
    }}>
      <div style={{ textAlign: 'left', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '8px', backgroundColor: position === 1 ? '#2ecc71' : '#e74c3c', color: 'white', fontWeight: 'bold', letterSpacing: '0.5px' }}>
            {posText}
          </span>
          <small style={{ color: '#aaa', fontFamily: 'monospace', letterSpacing: '-0.5px' }}>{truncateHash(id)}</small>
          {resolved ? (
             <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '8px', backgroundColor: '#eee', color: '#666' }}>종료됨</span>
          ) : (
             <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '8px', backgroundColor: '#e3f2fd', color: '#1976d2', fontWeight: 'bold' }}>진행중</span>
          )}
        </div>
        
        {/* 🌟 시작/종료 시간 표시 영역 */}
        <div style={{ fontSize: '12px', color: '#666', marginBottom: '15px', backgroundColor: '#f8f9fa', padding: '8px 12px', borderRadius: '8px', display: 'inline-block' }}>
          <div style={{ marginBottom: '4px' }}>🟢 시작: {startDate}</div>
          <div>🔴 종료: {endDate}</div>
        </div>

        <div style={{ fontWeight: '800', fontSize: '22px', color: '#2c3e50', marginBottom: '15px', borderLeft: '4px solid #4361ee', paddingLeft: '12px' }}>
          {Number(formatEther(amount)).toFixed(4)} ETH
          {resolved && <div style={{ marginTop: '8px' }}>{getResultUI()}</div>}
        </div>
        
        <div style={{ display: 'flex', gap: '30px', fontSize: '14px', padding: '12px 18px', backgroundColor: '#f4f6f8', borderRadius: '10px', border: '1px solid #eee' }}>
          <div>
            <span style={{ color: '#888', fontSize: '12px', fontWeight: 'bold' }}>시작 가격 (USD)</span> <br/>
            <strong style={{ color: '#333', fontSize: '16px' }}>${(Number(startPrice) / 10**8).toLocaleString(undefined, {minimumFractionDigits:2})}</strong>
          </div>
          <div>
            <span style={{ color: '#4caf50', fontSize: '12px', fontWeight: 'bold' }}>종료 가격 (USD)</span> <br/>
            <strong style={{ color: resolved ? '#333' : '#bbb', fontSize: '16px' }}>
              {resolved ? `$${(Number(endPrice) / 10**8).toLocaleString(undefined, {minimumFractionDigits:2})}` : '대기중...'}
            </strong>
          </div>
        </div>
      </div>

      <div style={{ marginLeft: '25px' }}>
        {!resolved && (
          <button 
            onClick={handleResolve}
            disabled={!isTimeUp || isPending || isFetchingPyth}
            style={{ 
              padding: '16px 28px', borderRadius: '14px', border: 'none', fontWeight: 'bold', fontSize: '15px',
              cursor: (!isTimeUp || isPending || isFetchingPyth) ? 'not-allowed' : 'pointer', 
              backgroundColor: isTimeUp ? '#4361ee' : '#e0e0e0', color: isTimeUp ? 'white' : '#999',
              transition: 'all 0.2s', boxShadow: isTimeUp ? '0 4px 15px rgba(67, 97, 238, 0.3)' : 'none'
            }}
          >
            {isFetchingPyth ? '📡...' : (isPending ? '⏳' : (isTimeUp ? '결과 확인' : '대기 중'))}
          </button>
        )}
      </div>
    </div>
  );
}

// 📱 메인 화면 컴포넌트
export default function Home() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const { isConnected, address } = useAccount();
  const { writeContract, writeContractAsync, isPending: isWritePending } = useWriteContract();
  const publicClient = usePublicClient();
  
  const [selectedHours, setSelectedHours] = useState(1);
  const [withdrawAmount, setWithdrawAmount] = useState(""); 
  const [depositAmount, setDepositAmount] = useState(""); 
  const [betAmount, setBetAmount] = useState("0.01");
  const [isFetchingPyth, setIsFetchingPyth] = useState(false);
  
  // 🌟 실시간 가격 상태 관리
  const [livePrice, setLivePrice] = useState(null);
  const [priceDirection, setPriceDirection] = useState("stable"); // up, down, stable
  const prevPriceRef = useRef(null);

  const [isBotRunning, setIsBotRunning] = useState(false);
  const botIntervalRef = useRef(null);

  // 🌟 [핵심] 실시간 가격 동기화 로직 (Pyth Network)
  useEffect(() => {
    const connection = new PriceServiceConnection(HERMES_URL);
    
    const fetchPrice = async () => {
      try {
        const priceFeeds = await connection.getLatestPriceFeeds([PYTH_ETH_USD_ID]);
        if (priceFeeds && priceFeeds.length > 0) {
          const priceStr = priceFeeds[0].getPriceUnchecked();
          const currentPrice = (Number(priceStr.price) * Math.pow(10, priceStr.expo)).toFixed(2);
          
          // 가격 상승/하락 애니메이션을 위한 상태 업데이트
          if (prevPriceRef.current) {
            if (currentPrice > prevPriceRef.current) setPriceDirection("up");
            else if (currentPrice < prevPriceRef.current) setPriceDirection("down");
            else setPriceDirection("stable");
          }
          
          setLivePrice(currentPrice);
          prevPriceRef.current = currentPrice;
          
          // 0.5초 후 가격 색상 초기화
          setTimeout(() => setPriceDirection("stable"), 500);
        }
      } catch (err) { console.error("가격 동기화 실패", err); }
    };

    fetchPrice(); // 최초 한 번 실행
    const interval = setInterval(fetchPrice, 2000); // 2초마다 갱신
    
    return () => clearInterval(interval); // 컴포넌트 언마운트 시 정리
  }, []);

  // 스마트 컨트랙트 데이터 읽기
  const { data: ownerAddress } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'owner' });
  const isOwner = address && ownerAddress && address.toLowerCase() === ownerAddress.toLowerCase();
  const { data: contractBalance } = useBalance({ address: CONTRACT_ADDRESS, watch: true });
  const { data: allBetIds } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getAllBetIds', watch: true, query: { enabled: !!isOwner } });
  const { data: userBetIds } = useReadContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'getUserBetIds', args: address ? [address] : undefined, watch: true, query: { enabled: !!address && !isOwner } });

  const displayBetIds = isOwner ? allBetIds : userBetIds;

  // 🤖 하우스 전용 자동 정산 봇 로직 (수정됨)
  const scanAndResolveBets = async () => {
    if (!allBetIds || allBetIds.length === 0) return;
    const currentTimestamp = Math.floor(Date.now() / 1000);
    for (let id of allBetIds) {
      try {
        const bet = await publicClient.readContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'bets', args: [id] });
        // 🌟 주의: 여기도 endPrice가 추가된 구조로 언패킹해야 에러가 안 납니다!
        const [betId, user, amount, position, startPrice, endPrice, startTime, duration, resolved] = bet;
        if (resolved || amount === 0n || currentTimestamp < Number(startTime) + Number(duration)) continue;

        console.log(`🤖 강제 정산 시도 [ID: ${truncateHash(id)}]`);
        const connection = new PriceServiceConnection(HERMES_URL);
        const reqId = PYTH_ETH_USD_ID.replace("0x", ""); 
        const vaas = await connection.getLatestVaas([reqId]);
        
        await writeContractAsync({
          address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'resolveBet',
          args: [id, vaas.map(base64ToHex)], value: parseEther("0.0001"), gas: 1000000n, 
        });
        await new Promise(resolve => setTimeout(resolve, 5000));
      } catch (error) { console.error(`❌ 봇 정산 에러:`, error); }
    }
  };

  useEffect(() => {
    if (isBotRunning) {
      scanAndResolveBets(); 
      botIntervalRef.current = setInterval(scanAndResolveBets, 15000); 
    } else {
      if (botIntervalRef.current) clearInterval(botIntervalRef.current);
    }
    return () => clearInterval(botIntervalRef.current);
  }, [isBotRunning, allBetIds]);

  // 베팅 함수
  const placeBet = async (pos) => {
    if (Number(betAmount) < 0.01 || Number(betAmount) > 0.1) { alert("⚠️ 0.01 ~ 0.1 ETH 사이만 가능합니다."); return; }
    try {
      setIsFetchingPyth(true);
      const connection = new PriceServiceConnection(HERMES_URL);
      const vaas = await connection.getLatestVaas([PYTH_ETH_USD_ID.replace("0x", "")]);
      setIsFetchingPyth(false);

      writeContract({
        address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'placeBet',
        args: [pos, BigInt(selectedHours * 3600), vaas.map(base64ToHex)],
        value: parseEther(betAmount.toString()) + parseEther("0.0001"), gas: 1000000n, 
      });
    } catch (error) { setIsFetchingPyth(false); alert("데이터 동기화 실패."); }
  };

  // 자금 관리 함수
  const handleDeposit = () => {
    if(!depositAmount || Number(depositAmount) <= 0) return;
    writeContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'depositFunds', value: parseEther(depositAmount.toString()) }, { onSuccess() { setDepositAmount(""); } });
  };
  const handleWithdraw = () => {
    if(!withdrawAmount || Number(withdrawAmount) <= 0) return;
    writeContract({ address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'withdrawFunds', args: [parseEther(withdrawAmount.toString())] }, { onSuccess() { setWithdrawAmount(""); } });
  };

  if (!mounted) return <div style={{ minHeight: '100vh', backgroundColor: '#f4f6f8' }} />;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', paddingTop: '5vh', backgroundColor: '#f4f6f8', fontFamily: 'sans-serif', paddingBottom: '5vh' }}>
      
      {/* 승리 애니메이션 CSS */}
      <style jsx global>{`
        @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.7; } 100% { opacity: 1; } }
        @keyframes priceUp { from { background-color: rgba(46, 204, 113, 0.4); } to { background-color: transparent; } }
        @keyframes priceDown { from { background-color: rgba(231, 76, 60, 0.4); } to { background-color: transparent; } }
      `}</style>

      <div style={{ width: '100%', maxWidth: '550px', backgroundColor: '#ffffff', padding: '30px', borderRadius: '28px', boxShadow: '0 15px 40px rgba(0,0,0,0.06)' }}>
        
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h2 style={{ margin: 0, color: '#2c3e50', letterSpacing: '-1px' }}>💰 ETH Binary</h2>
          <ConnectButton showBalance={false} chainStatus="icon" />
        </header>

        {isConnected ? (
          <>
            {/* 관리자 패널 */}
            {isOwner && (
              <div style={{ background: '#2c3e50', color: '#fff', padding: '20px', borderRadius: '18px', marginBottom: '25px', boxShadow: '0 5px 15px rgba(0,0,0,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold', color: '#f1c40f', fontSize: '16px' }}>👑 Admin Panel</span>
                  <span style={{ fontSize: '14px', opacity: 0.9 }}>House Balance: <strong>{contractBalance?.value ? Number(formatEther(contractBalance.value)).toFixed(4) : '0.00'} ETH</strong></span>
                </div>
                
                <div style={{ padding: '15px', background: 'rgba(255,255,255,0.08)', borderRadius: '12px', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ fontSize: '14px' }}><strong>🤖 클라이언트 자동 정산 봇</strong><br/><span style={{ fontSize: '12px', color: '#ccc' }}>만료된 베팅을 브라우저에서 강제로 정산합니다.</span></div>
                  <button onClick={() => setIsBotRunning(!isBotRunning)} style={{ padding: '10px 20px', borderRadius: '20px', border: 'none', fontWeight: 'bold', cursor: 'pointer', background: isBotRunning ? '#e74c3c' : '#2ecc71', color: '#fff', transition: 'all 0.2s' }}>
                    {isBotRunning ? '정지 🛑' : '가동 🚀'}
                  </button>
                </div>
                
                <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                  <input type="number" placeholder="입금(ETH)" value={depositAmount} onChange={e => setDepositAmount(e.target.value)} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', color: '#000', outline: 'none' }} />
                  <button onClick={handleDeposit} disabled={isWritePending} style={{ background: '#2ecc71', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer', padding: '0 25px', fontWeight: 'bold', fontSize: '14px' }}>입금</button>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type="number" placeholder="출금(ETH)" value={withdrawAmount} onChange={e => setWithdrawAmount(e.target.value)} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', color: '#000', outline: 'none' }} />
                  <button onClick={handleWithdraw} disabled={isWritePending} style={{ background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer', padding: '0 25px', fontWeight: 'bold', fontSize: '14px' }}>출금</button>
                </div>
              </div>
            )}

            {/* 🌟 [핵심] 실시간 가격 시세판 UI */}
            <section style={{ 
              background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', 
              color: 'white', padding: '30px', borderRadius: '24px', 
              textAlign: 'center', marginBottom: '25px', 
              boxShadow: '0 10px 25px rgba(30,60,114,0.15)',
              position: 'relative', overflow: 'hidden',
              animation: priceDirection === "up" ? 'priceUp 0.5s' : priceDirection === "down" ? 'priceDown 0.5s' : 'none'
            }}>
              <div style={{ fontSize: '14px', opacity: 0.8, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>실시간 이더리움 가격 (Pyth)</div>
              <div style={{ 
                fontSize: '52px', fontWeight: '900', margin: '0', letterSpacing: '-2px',
                color: priceDirection === "up" ? '#88d8b0' : priceDirection === "down" ? '#ffb3b3' : 'white',
                transition: 'color 0.2s ease'
              }}>
                {livePrice ? `$${Number(livePrice).toLocaleString(undefined, {minimumFractionDigits:2})}` : '📡 연결 중...'}
              </div>
              <div style={{ fontSize: '12px', color: '#88d8b0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '10px' }}>
                <span style={{ width: '8px', height: '8px', backgroundColor: '#88d8b0', borderRadius: '50%', display: 'inline-block', animation: 'pulse 1s infinite' }}></span> 데이터 실시간 동기화 (2초)
              </div>
            </section>

            {/* 베팅 UI 설정 */}
            <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '16px', marginBottom: '20px', border: '1px solid #eee' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <label style={{ fontWeight: 'bold', color: '#555' }}>⏳ 베팅 기간 설정</label>
                <select value={selectedHours} onChange={e => setSelectedHours(Number(e.target.value))} style={{ padding: '10px 16px', borderRadius: '10px', border: '1px solid #ddd', outline: 'none', fontSize: '14px', cursor: 'pointer', appearance: 'none', background: '#fff' }}>
                  <option value={1}>1시간 뒤 결과 확인</option><option value={4}>4시간 뒤 결과 확인</option><option value={24}>24시간 뒤 결과 확인</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontWeight: 'bold', color: '#555' }}>💰 베팅 금액 (ETH)</label>
                <input type="number" step="0.01" min="0.01" max="0.1" value={betAmount} onChange={e => setBetAmount(e.target.value)} style={{ width: '130px', textAlign: 'right', padding: '10px 16px', borderRadius: '10px', border: '1px solid #ddd', outline: 'none', fontSize: '16px', fontWeight: 'bold' }} />
              </div>
            </div>

            {/* UP/DOWN 버튼 */}
            <div style={{ display: 'flex', gap: '15px', marginBottom: '40px' }}>
              <button onClick={() => placeBet(1)} disabled={isWritePending || isFetchingPyth} style={{ flex: 1, padding: '22px', background: (isWritePending || isFetchingPyth) ? '#9e9e9e' : '#2ecc71', color: 'white', border: 'none', borderRadius: '18px', fontWeight: '900', fontSize: '22px', cursor: 'pointer', transition: 'transform 0.1s, boxShadow 0.1s', boxShadow: '0 6px 0 #27ae60', active: { transform: 'translateY(3px)', boxShadow: '0 3px 0 #27ae60' } }}>
                UP 🚀
              </button>
              <button onClick={() => placeBet(0)} disabled={isWritePending || isFetchingPyth} style={{ flex: 1, padding: '22px', background: (isWritePending || isFetchingPyth) ? '#9e9e9e' : '#e74c3c', color: 'white', border: 'none', borderRadius: '18px', fontWeight: '900', fontSize: '22px', cursor: 'pointer', transition: 'transform 0.1s, boxShadow 0.1s', boxShadow: '0 6px 0 #c0392b', active: { transform: 'translateY(3px)', boxShadow: '0 3px 0 #c0392b' } }}>
                DOWN 📉
              </button>
            </div>

            {/* 베팅 내역 목록 */}
            <section>
              <h3 style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '15px', margin: '0 0 20px 0', color: '#2c3e50', fontSize: '20px', fontWeight: '800' }}>
                {isOwner ? "전체 유저 베팅 감독" : "나의 베팅 참여 내역"}
              </h3>
              <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '8px' }}>
                {displayBetIds && displayBetIds.length > 0 ? (
                  [...displayBetIds].reverse().map(id => <BetItem key={id} betId={id} />)
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: '#999', background: '#fbfbfb', borderRadius: '16px', border: '1px dashed #ddd' }}>
                     <div style={{ fontSize: '40px', marginBottom: '10px' }}>📑</div>
                     베팅 내역이 아직 없습니다.<br/>위 버튼을 눌러 첫 예측을 시작해 보세요!
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#666', background: '#f8f9fa', borderRadius: '24px', border: '1px dashed #ccc' }}>
            {/* 지갑 연결 유도 UI */}
            <div style={{ fontSize: '60px', marginBottom: '20px' }}>🔒</div>
            <h3 style={{ margin: '0 0 10px 0', color: '#333', fontSize: '20px', fontWeight: '800' }}>서비스가 잠겨 있습니다</h3>
            <p style={{ margin: 0, fontSize: '15px', lineHeight: '1.5', color: '#777' }}>
              이더리움 가격 예측 게임에 참여하시려면<br/>
              우측 상단의 버튼을 눌러 메타마스크 지갑을 연결해 주세요.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}