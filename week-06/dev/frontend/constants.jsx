export const CONTRACT_ADDRESS = "0x5c81732cb2a0B3010e60D7df342eC1933F7Fca4b";

export const CONTRACT_ABI = [
  {
    "inputs": [
      { "internalType": "address", "name": "_pythContract", "type": "address" },
      { "internalType": "bytes32", "name": "_ethUsdPriceId", "type": "bytes32" }
    ],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bytes32", "name": "betId", "type": "bytes32" },
      { "indexed": true, "internalType": "address", "name": "user", "type": "address" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" },
      { "internalType": "enum EthPrediction.Position", "name": "position", "type": "uint8" },
      { "internalType": "int64", "name": "startPrice", "type": "int64" },
      { "internalType": "uint256", "name": "duration", "type": "uint256" }
    ],
    "name": "BetPlaced",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bytes32", "name": "betId", "type": "bytes32" },
      { "indexed": true, "internalType": "address", "name": "user", "type": "address" },
      { "internalType": "enum EthPrediction.BetResult", "name": "result", "type": "uint8" },
      { "internalType": "uint256", "name": "payout", "type": "uint256" }
    ],
    "name": "BetResolved",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "getAllBetIds",
    "outputs": [{ "internalType": "bytes32[]", "name": "", "type": "bytes32[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "_user", "type": "address" }],
    "name": "getUserBetIds",
    "outputs": [{ "internalType": "bytes32[]", "name": "", "type": "bytes32[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "bytes32", "name": "_betId", "type": "bytes32" }],
    "name": "bets",
    "outputs": [
      { "internalType": "bytes32", "name": "id", "type": "bytes32" },
      { "internalType": "address", "name": "user", "type": "address" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" },
      { "internalType": "enum EthPrediction.Position", "name": "position", "type": "uint8" },
      { "internalType": "int64", "name": "startPrice", "type": "int64" },
      { "internalType": "int64", "name": "endPrice", "type": "int64" }, // 👈 추가된 부분
      { "internalType": "uint256", "name": "startTime", "type": "uint256" },
      { "internalType": "uint256", "name": "duration", "type": "uint256" },
      { "internalType": "bool", "name": "resolved", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "enum EthPrediction.Position", "name": "_position", "type": "uint8" },
      { "internalType": "uint256", "name": "_duration", "type": "uint256" },
      { "internalType": "bytes[]", "name": "priceUpdateData", "type": "bytes[]" }
    ],
    "name": "placeBet",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "bytes32", "name": "_betId", "type": "bytes32" },
      { "internalType": "bytes[]", "name": "priceUpdateData", "type": "bytes[]" }
    ],
    "name": "resolveBet",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "depositFunds",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_amount", "type": "uint256" }],
    "name": "withdrawFunds",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  }
]