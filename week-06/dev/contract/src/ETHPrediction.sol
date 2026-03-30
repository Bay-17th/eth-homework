// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@pythnetwork/pyth-sdk-solidity/IPyth.sol";
import "@pythnetwork/pyth-sdk-solidity/PythStructs.sol";

contract EthPrediction {
    IPyth public pyth;
    bytes32 public ethUsdPriceId;
    address public owner;

    enum Position { DOWN, UP }
    enum BetResult { WIN, LOSE, DRAW }

    struct Bet {
        bytes32 id;
        address user;
        uint256 amount;
        Position position;
        int64 startPrice;
        int64 endPrice;     // 🌟 새로 추가됨: 종료가 저장용
        uint256 startTime;
        uint256 duration;
        bool resolved;
    }

    mapping(bytes32 => Bet) public bets;
    bytes32[] public allBetIds;
    mapping(address => bytes32[]) public userBetIds;
    mapping(address => uint8) public activeBetCount;

    uint256 public constant REWARD_MULTIPLIER = 2;
    uint256 public constant MIN_BET_AMOUNT = 0.01 ether;
    uint256 public constant MAX_BET_AMOUNT = 0.1 ether;

    uint256 private constant _NOT_ENTERED = 1;
    uint256 private constant _ENTERED = 2;
    uint256 private _status;

    event BetPlaced(bytes32 indexed betId, address indexed user, uint256 amount, Position position, int64 startPrice, uint256 duration);
    event BetResolved(bytes32 indexed betId, address indexed user, BetResult result, uint256 payout);
    event FundsDeposited(address indexed sender, uint256 amount);
    event FundsWithdrawn(address indexed owner, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    modifier nonReentrant() {
        require(_status != _ENTERED, "ReentrancyGuard: reentrant call");
        _status = _ENTERED;
        _;
        _status = _NOT_ENTERED;
    }

    constructor(address _pythContract, bytes32 _ethUsdPriceId) {
        pyth = IPyth(_pythContract);
        ethUsdPriceId = _ethUsdPriceId;
        owner = msg.sender;
        _status = _NOT_ENTERED;
    }

    function _generateBetId(address _user) private view returns (bytes32) {
        return keccak256(abi.encodePacked(block.timestamp, _user, allBetIds.length));
    }

    function depositFunds() external payable onlyOwner {
        require(msg.value > 0, "Must send ETH");
        emit FundsDeposited(msg.sender, msg.value);
    }

    function placeBet(Position _position, uint256 _duration, bytes[] calldata priceUpdateData) external payable nonReentrant {
        uint fee = pyth.getUpdateFee(priceUpdateData);
        require(msg.value >= MIN_BET_AMOUNT + fee, "Insufficient funds for bet + oracle fee");

        pyth.updatePriceFeeds{value: fee}(priceUpdateData);

        PythStructs.Price memory price = pyth.getPriceNoOlderThan(ethUsdPriceId, 60);
        int64 currentPrice = price.price;
        uint256 actualBetAmount = msg.value - fee;

        require(address(this).balance >= actualBetAmount * REWARD_MULTIPLIER, "House insufficient funds");
        require(_duration >= 1 hours && _duration <= 24 hours, "Invalid duration");
        require(activeBetCount[msg.sender] < 3, "Max bets reached");

        bytes32 newBetId = _generateBetId(msg.sender);

        bets[newBetId] = Bet({
            id: newBetId,
            user: msg.sender,
            amount: actualBetAmount,
            position: _position,
            startPrice: currentPrice,
            endPrice: 0, // 🌟 시작 시점에는 0으로 초기화
            startTime: block.timestamp,
            duration: _duration,
            resolved: false
        });

        allBetIds.push(newBetId);
        userBetIds[msg.sender].push(newBetId);
        activeBetCount[msg.sender]++;

        emit BetPlaced(newBetId, msg.sender, actualBetAmount, _position, currentPrice, _duration);
    }

    function resolveBet(bytes32 _betId, bytes[] calldata priceUpdateData) external payable nonReentrant {
        Bet storage bet = bets[_betId];
        require(bet.amount > 0, "Bet does not exist");
        require(!bet.resolved, "Bet already resolved");
        require(block.timestamp >= bet.startTime + bet.duration, "Time not up");

        uint fee = pyth.getUpdateFee(priceUpdateData);
        require(msg.value >= fee, "Insufficient fee for oracle update");
        pyth.updatePriceFeeds{value: fee}(priceUpdateData);

        PythStructs.Price memory price = pyth.getPriceNoOlderThan(ethUsdPriceId, 60);
        int64 endPrice = price.price;

        bet.resolved = true;
        bet.endPrice = endPrice; // 🌟 정산된 가격을 구조체에 저장!
        activeBetCount[bet.user]--;

        if (endPrice == bet.startPrice) {
            (bool success, ) = bet.user.call{value: bet.amount}("");
            require(success, "Refund failed");
            emit BetResolved(_betId, bet.user, BetResult.DRAW, bet.amount);
            return;
        }

        bool isWinner = false;
        if (bet.position == Position.UP && endPrice > bet.startPrice) isWinner = true;
        else if (bet.position == Position.DOWN && endPrice < bet.startPrice) isWinner = true;

        if (isWinner) {
            uint256 payout = bet.amount * REWARD_MULTIPLIER;
            (bool success, ) = bet.user.call{value: payout}("");
            require(success, "Payout failed");
            emit BetResolved(_betId, bet.user, BetResult.WIN, payout);
        } else {
            emit BetResolved(_betId, bet.user, BetResult.LOSE, 0);
        }
    }

    function getAllBetIds() external view returns (bytes32[] memory) {
        return allBetIds;
    }

    function getUserBetIds(address _user) external view returns (bytes32[] memory) {
        return userBetIds[_user];
    }

    receive() external payable {
        emit FundsDeposited(msg.sender, msg.value);
    }

    function withdrawFunds(uint256 _amount) external onlyOwner {
        require(address(this).balance >= _amount, "Insufficient house balance");
        emit FundsWithdrawn(msg.sender, _amount);
        (bool success, ) = owner.call{value: _amount}("");
        require(success, "Withdraw failed");
    }
}