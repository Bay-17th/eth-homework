// 주의: 배포하신 실제 Counter 컨트랙트 주소로 꼭 변경해주세요!
export const COUNTER_CONTRACT_ADDRESS = '0x21a68Cd86Be5963475d897B15e1f61C5CAF1d1c4';

// Counter.sol의 모든 함수가 포함된 ABI
export const counterAbi = [
  {
    type: 'function',
    name: 'count',
    inputs: [],
    outputs: [{ type: 'uint256', name: '' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getCount',
    inputs: [],
    outputs: [{ type: 'uint256', name: '' }],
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
] as const; 