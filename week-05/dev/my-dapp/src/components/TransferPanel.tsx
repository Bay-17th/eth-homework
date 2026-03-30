import { useEffect, useMemo, useState } from 'react'
import type { ComponentProps } from 'react'
import { BaseError, formatEther, isAddress, parseEther } from 'viem'
import {
  useAccount,
  useBalance,
  useSendTransaction,
  useSwitchChain,
  useWaitForTransactionReceipt,
} from 'wagmi'
import { sepolia } from 'wagmi/chains'

type TransferPhase = 'idle' | 'pending' | 'confirming' | 'success' | 'error'

type TransferHistoryStatus = 'pending' | 'confirming' | 'success' | 'error'

type TransferHistoryItem = {
  hash: string
  recipient: string
  amount: string
  status: TransferHistoryStatus
  createdAt: number
}

function shortenHex(value: string) {
  return `${value.slice(0, 6)}...${value.slice(-4)}`
}

function getHistoryStatusLabel(status: TransferHistoryStatus) {
  switch (status) {
    case 'pending':
      return '서명 대기'
    case 'confirming':
      return '확인 중'
    case 'success':
      return '완료'
    case 'error':
      return '실패'
  }
}

function getErrorMessage(error: BaseError | Error | null | undefined) {
  if (!error) {
    return null
  }

  if (error instanceof BaseError) {
    return error.shortMessage
  }

  return error.message
}

export function TransferPanel() {
  const { address, chain, isConnected } = useAccount()
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [pendingTransfer, setPendingTransfer] = useState<{
    recipient: string
    amount: string
  } | null>(null)
  const [transferHistory, setTransferHistory] = useState<TransferHistoryItem[]>([])

  const {
    data: balance,
    isLoading: isBalanceLoading,
    refetch: refetchBalance,
  } = useBalance({
    address,
    chainId: sepolia.id,
  })

  const {
    data: hash,
    error: sendError,
    isPending,
    sendTransaction,
  } = useSendTransaction()

  const {
    error: receiptError,
    isLoading: isConfirming,
    isSuccess: isConfirmed,
  } = useWaitForTransactionReceipt({
    hash,
    chainId: sepolia.id,
    confirmations: 1,
  })

  const {
    chains,
    error: switchError,
    isPending: isSwitching,
    switchChain,
  } = useSwitchChain()

  useEffect(() => {
    if (isConfirmed) {
      void refetchBalance()
    }
  }, [isConfirmed, refetchBalance])

  useEffect(() => {
    if (!hash || !pendingTransfer) {
      return
    }

    setTransferHistory((previousHistory) => {
      if (previousHistory.some((item) => item.hash === hash)) {
        return previousHistory
      }

      const nextHistoryItem: TransferHistoryItem = {
        hash,
        recipient: pendingTransfer.recipient,
        amount: pendingTransfer.amount,
        status: 'pending',
        createdAt: Date.now(),
      }

      return [
        nextHistoryItem,
        ...previousHistory,
      ].slice(0, 5)
    })

    setPendingTransfer(null)
  }, [hash, pendingTransfer])

  useEffect(() => {
    if (!hash) {
      return
    }

    const historyStatus: TransferHistoryStatus = receiptError
      ? 'error'
      : isConfirmed
        ? 'success'
        : isConfirming
          ? 'confirming'
          : 'pending'

    setTransferHistory((previousHistory) =>
      previousHistory.map((item) =>
        item.hash === hash ? { ...item, status: historyStatus } : item,
      ),
    )
  }, [hash, isConfirming, isConfirmed, receiptError])

  const targetChain = chains.find((item) => item.id === sepolia.id)
  const balanceText = useMemo(() => {
    if (!balance) {
      return '--'
    }

    return Number(formatEther(balance.value)).toFixed(4)
  }, [balance])

  const currentPhase: TransferPhase = (() => {
    if (formError || sendError || receiptError) {
      return 'error'
    }

    if (isPending) {
      return 'pending'
    }

    if (isConfirming) {
      return 'confirming'
    }

    if (isConfirmed) {
      return 'success'
    }

    return 'idle'
  })()

  const statusLabel = (() => {
    switch (currentPhase) {
      case 'pending':
        return '서명 대기 중'
      case 'confirming':
        return '블록 확인 중'
      case 'success':
        return '전송 완료'
      case 'error':
        return '다시 확인 필요'
      default:
        return '전송 준비 완료'
    }
  })()

  const statusMessage =
    formError ??
    getErrorMessage(sendError) ??
    getErrorMessage(receiptError) ??
    (isPending
      ? '지갑에서 트랜잭션 서명을 승인해주세요.'
      : isConfirming
        ? '트랜잭션이 Sepolia 블록에 포함될 때까지 기다리는 중입니다.'
        : isConfirmed
          ? '1회 이상 확인되었고 잔액도 다시 조회했습니다.'
          : '받는 주소와 전송 금액을 입력한 뒤 ETH를 보낼 수 있습니다.')

  const submitLabel =
    isPending ? '서명 요청 중...' : isConfirming ? '확인 중...' : 'ETH 전송하기'

  const isWrongNetwork = Boolean(chain && chain.id !== sepolia.id)
  const isTransferDisabled = !isConnected || isWrongNetwork || isPending || isConfirming

  const handleSubmit: NonNullable<ComponentProps<'form'>['onSubmit']> = (event) => {
    event.preventDefault()
    setFormError(null)

    const trimmedRecipient = recipient.trim()
    const trimmedAmount = amount.trim()

    if (!isConnected) {
      setFormError('먼저 지갑을 연결해주세요.')
      return
    }

    if (isWrongNetwork) {
      setFormError('Sepolia 네트워크로 전환한 뒤 다시 시도해주세요.')
      return
    }

    if (!isAddress(trimmedRecipient)) {
      setFormError('유효한 받는 주소를 입력해주세요.')
      return
    }

    if (!trimmedAmount) {
      setFormError('전송할 ETH 수량을 입력해주세요.')
      return
    }

    let value: bigint

    try {
      value = parseEther(trimmedAmount)
    } catch {
      setFormError('금액 형식이 올바르지 않습니다. 예: 0.01')
      return
    }

    if (value <= 0n) {
      setFormError('0보다 큰 금액만 전송할 수 있습니다.')
      return
    }

    setPendingTransfer({
      recipient: trimmedRecipient,
      amount: trimmedAmount,
    })

    sendTransaction({
      to: trimmedRecipient,
      value,
    })
  }

  return (
    <section className="panel transfer-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">ETH Transfer</p>
          <h2>Sepolia에서 테스트 ETH 보내기</h2>
        </div>
        <span className={`status-pill status-${currentPhase}`}>{statusLabel}</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span>연결 상태</span>
          <strong>{isConnected ? 'Connected' : 'Disconnected'}</strong>
        </div>
        <div className="stat-card">
          <span>현재 네트워크</span>
          <strong>{chain?.name ?? '없음'}</strong>
        </div>
        <div className="stat-card">
          <span>지갑 잔액</span>
          <strong>{isBalanceLoading ? '불러오는 중...' : `${balanceText} ETH`}</strong>
        </div>
      </div>

      {isWrongNetwork ? (
        <div className="notice warning-notice">
          <div>
            <strong>Sepolia로 전환이 필요합니다.</strong>
            <p>현재 {chain?.name}에 연결되어 있어 전송이 비활성화되었습니다.</p>
          </div>
          <button
            className="secondary-button"
            type="button"
            onClick={() => switchChain({ chainId: sepolia.id })}
            disabled={isSwitching || !targetChain}
          >
            {isSwitching ? '전환 중...' : 'Sepolia로 전환'}
          </button>
        </div>
      ) : null}

      {switchError ? <p className="helper-text error-text">{getErrorMessage(switchError)}</p> : null}

      <form className="transfer-form" onSubmit={handleSubmit}>
        <label>
          <span>받는 주소</span>
          <input
            type="text"
            placeholder="0x..."
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
          />
        </label>

        <label>
          <span>전송 금액 (ETH)</span>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>

        <button className="primary-button submit-button" type="submit" disabled={isTransferDisabled}>
          {submitLabel}
        </button>
      </form>

      <div className="notice status-notice">
        <p>{statusMessage}</p>
        {hash ? (
          <a
            href={`https://sepolia.etherscan.io/tx/${hash}`}
            target="_blank"
            rel="noreferrer"
          >
            트랜잭션 보기
          </a>
        ) : null}
      </div>

      <section className="history-panel">
        <div className="history-header">
          <div>
            <p className="eyebrow">Transaction history</p>
            <h3>최근 전송 내역</h3>
          </div>
          <span className="history-count">{transferHistory.length}건</span>
        </div>

        {transferHistory.length === 0 ? (
          <p className="empty-state">아직 전송한 트랜잭션이 없습니다.</p>
        ) : (
          <ul className="history-list">
            {transferHistory.map((item) => (
              <li key={item.hash} className="history-item">
                <div>
                  <div className="history-row">
                    <strong>{item.amount} ETH</strong>
                    <span className={`status-pill status-${item.status}`}>
                      {getHistoryStatusLabel(item.status)}
                    </span>
                  </div>
                  <p className="history-meta">받는 주소: {shortenHex(item.recipient)}</p>
                  <p className="history-meta">
                    전송 시각:{' '}
                    {new Date(item.createdAt).toLocaleTimeString('ko-KR', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </p>
                </div>

                <a
                  href={`https://sepolia.etherscan.io/tx/${item.hash}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {shortenHex(item.hash)}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  )
}
