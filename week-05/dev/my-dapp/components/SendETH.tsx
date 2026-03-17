// @/components/SendETH.tsx
'use client';

import { useState } from 'react';
import { useSendTransaction, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem'; // ETH 단위를 Wei 단위로 변환해주는 유틸리티

// 가독성과 Containment를 위한 로컬 스타일 객체 (inline style 대신 사용)
const styles = {
  container: {
    maxWidth: '400px', // 컴포넌트 전체 너비 제한
    margin: '20px auto', // 중앙 정렬 및 여백
    padding: '25px',
    border: '1px solid #ddd',
    borderRadius: '12px',
    backgroundColor: '#fbfbfb',
    boxShadow: '0 4px 6px rgba(0,0,0,0.05)', // 부드러운 그림자
    display: 'flex',
    flexDirection: 'column' as const, // TS 타입 맞춤
    gap: '18px',
  },
  heading: {
    textAlign: 'center' as const,
    marginBottom: '10px',
    color: '#333',
    fontWeight: 'bold',
    fontSize: '1.25rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '10px',
  },
  input: {
    padding: '12px 15px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '16px',
    width: '100%',
    boxSizing: 'border-box' as const, // padding이 width를 벗어나지 않게 함
  },
  button: {
    padding: '12px 24px', // 가로 패딩을 줘서 덜 길어 보이게 함
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: 'bold',
    color: 'white',
    backgroundColor: '#007bff', // 기본 파란색
    cursor: 'pointer',
    transition: 'background-color 0.2s ease', // 부드러운 hover 효과
    width: 'auto', // 버튼 크기를 내용에 맞춤 (가장 중요!)
    alignSelf: 'center' as const, // 버튼만 중앙 정렬
  },
  buttonDisabled: {
    backgroundColor: '#a0a0a0',
    cursor: 'not-allowed',
  },
  successMessage: {
    color: '#28a745', // 성공 녹색
    textAlign: 'center' as const,
    marginTop: '15px',
    fontWeight: 'bold',
    wordBreak: 'break-all' as const, // 긴 해시값 처리
  },
};

export default function SendETH() {
  // 1. 입력 필드 상태 관리
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');

  // 2. wagmi 훅 세팅
  const { sendTransaction, data: hash, isPending } = useSendTransaction();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ 
    hash 
  });

  // 3. 전송 실행 함수
  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toAddress || !amount) return;
    
    sendTransaction({
      to: toAddress as `0x${string}`,
      value: parseEther(amount), // "0.01" ETH를 컴퓨터가 아는 단위로 변환
    });
  };

  // 버튼 상태에 따른 스타일 동적 적용
  const buttonStyle = isPending || isConfirming
    ? { ...styles.button, ...styles.buttonDisabled }
    : styles.button;

  return (
    <div style={styles.container}>
      <h3 style={styles.heading}>ETH 전송하기</h3>
      
      <form onSubmit={handleSend} style={{ display: 'contents' }}> {/* form은 스타일 적용하지 않고 내용물만 렌더링 */}
        <div style={styles.inputGroup}>
          {/* 주소 및 금액 입력 필드 */}
          <input 
            placeholder="받는 주소 (0x...)" 
            value={toAddress} 
            onChange={(e) => setToAddress(e.target.value)} 
            style={styles.input}
          />
          <input 
            placeholder="보낼 금액 (ETH)" 
            type="number" step="0.0001"
            value={amount} 
            onChange={(e) => setAmount(e.target.value)} 
            style={styles.input}
          />
        </div>

        {/* 전송 버튼 및 상태 표시 */}
        <button disabled={isPending || isConfirming} type="submit" style={buttonStyle}>
          {isPending ? '지갑에서 서명 대기 중...' : 
           isConfirming ? '블록체인 확인 중...' : '전송하기'}
        </button>
      </form>

      {/* 결과 메시지 */}
      {isSuccess && hash && (
        <p style={styles.successMessage}>
          ✅ 전송 완료! (Hash: {hash.slice(0, 10)}...)
        </p>
      )}
    </div>
  );
}