export const COUNTER_CONTRACT_ADDRESS = '0x6dD1fED985C29486D9867dD658995B4B08e3D37f';

export const COUNTER_ABI = [
  {
    type: 'function',
    name: 'count',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'increment',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'decrement',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'reset',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  // 이벤트 리스닝을 위한 ABI 추가
  {
    type: 'event',
    name: 'CountChanged',
    inputs: [{ indexed: false, name: 'newCount', type: 'uint256' }],
  },
] as const;