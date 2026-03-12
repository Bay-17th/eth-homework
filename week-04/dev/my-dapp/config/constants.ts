export const LIQUIDITY_PROVIDER_ADDRESS = "0x1d9dF8a03484797DFa22b7759B79Da223dC5f75D";
export const BAY_TOKEN_ADDRESS = "0x1B693649F7C71992e57412756a374df527fFf58b";
export const STAR_TOKEN_ADDRESS = "0x993883b89188A17b093318777ffB0eBba8f80886";
export const COUNTER_ADDRESS = "0xACC73605c9828A6aB07836aE83EdfecBCA7a0A6F";

export const COUNTER_ABI = [
  {
    "type": "function",
    "name": "decrement",
    "inputs": [],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "increment",
    "inputs": [],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "number",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "setNumber",
    "inputs": [
      {
        "name": "newNumber",
        "type": "uint256",
        "internalType": "uint256"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  }
] as const;
