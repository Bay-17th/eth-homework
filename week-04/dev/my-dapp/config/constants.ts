import { parseAbi } from 'viem';

export const COUNTER_ADDRESS = '0xE170E5E9Ae6C10913681452FcdC5E8009D67FDf9';

export const COUNTER_ABI = parseAbi([
  'function count() view returns (uint256)',
  'function increment() nonpayable',
  'function decrement() nonpayable',
]);