// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/// @title RafflePool - 펀딩형 래플 컨트랙트
/// @notice 참가자들이 ETH로 티켓을 구매하고, 마감 후 랜덤 당첨자가 전체 풀을 가져갑니다.
contract Raffle {
    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------

    address public owner;
    uint256 public ticketPrice;  // wei 단위
    uint256 public maxTickets;
    uint256 public deadline;

    address[] public participants; // 티켓 1장 = participants 배열에 주소 1개 추가
    mapping(address => uint256) public ticketCount;

    address public winner;
    bool public winnerDrawn;
    bool public prizeClaimed;
    bool public cancelled;

    // -------------------------------------------------------------------------
    // Events
    // -------------------------------------------------------------------------

    event TicketPurchased(address indexed buyer, uint256 tickets, uint256 totalPool);
    event WinnerDrawn(address indexed winner, uint256 prize);
    event PrizeClaimed(address indexed winner, uint256 amount);
    event RaffleCancelled();
    event Refunded(address indexed participant, uint256 amount);

    // -------------------------------------------------------------------------
    // Errors
    // -------------------------------------------------------------------------

    error NotOwner();
    error RaffleNotActive();
    error RaffleNotEnded();
    error AlreadyDrawn();
    error NotWinner();
    error PrizeAlreadyClaimed();
    error WrongAmount();
    error NoParticipants();
    error TicketsSoldOut();
    error NotCancelled();
    error NoTicketsToRefund();

    // -------------------------------------------------------------------------
    // Modifiers
    // -------------------------------------------------------------------------

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    // -------------------------------------------------------------------------
    // Constructor
    // -------------------------------------------------------------------------

    /// @param _ticketPrice 티켓 1장 가격 (wei)
    /// @param _maxTickets 최대 티켓 수
    /// @param _duration 래플 지속 시간 (초)
    constructor(uint256 _ticketPrice, uint256 _maxTickets, uint256 _duration) {
        owner = msg.sender;
        ticketPrice = _ticketPrice;
        maxTickets = _maxTickets;
        deadline = block.timestamp + _duration;
    }

    // -------------------------------------------------------------------------
    // External Functions
    // -------------------------------------------------------------------------

    /// @notice 티켓 구매. 원하는 수량만큼 ETH 전송
    /// @param amount 구매할 티켓 수량
    function buyTicket(uint256 amount) external payable {
        if (cancelled || winnerDrawn || block.timestamp >= deadline) revert RaffleNotActive();
        if (amount == 0) revert WrongAmount();
        if (msg.value != ticketPrice * amount) revert WrongAmount();
        if (participants.length + amount > maxTickets) revert TicketsSoldOut();

        for (uint256 i = 0; i < amount; i++) {
            participants.push(msg.sender);
        }
        ticketCount[msg.sender] += amount;

        emit TicketPurchased(msg.sender, amount, address(this).balance);
    }

    /// @notice 래플 종료 후 당첨자 추첨 (오너 전용)
    /// @dev 마감 또는 매진 상태여야 호출 가능
    function drawWinner() external onlyOwner {
        bool timeUp = block.timestamp >= deadline;
        bool soldOut = participants.length >= maxTickets;
        if (!timeUp && !soldOut) revert RaffleNotEnded();
        if (winnerDrawn) revert AlreadyDrawn();
        if (cancelled) revert RaffleNotActive();
        if (participants.length == 0) revert NoParticipants();

        // CEI: 상태 먼저 변경
        uint256 randomIndex = uint256(
            keccak256(abi.encodePacked(block.prevrandao, block.timestamp, participants.length))
        ) % participants.length;

        winner = participants[randomIndex];
        winnerDrawn = true;

        emit WinnerDrawn(winner, address(this).balance);
    }

    /// @notice 당첨자가 상금 수령
    function claimPrize() external {
        if (!winnerDrawn) revert RaffleNotEnded();
        if (msg.sender != winner) revert NotWinner();
        if (prizeClaimed) revert PrizeAlreadyClaimed();

        // CEI: 상태 먼저 변경
        prizeClaimed = true;
        uint256 amount = address(this).balance;

        (bool success,) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");

        emit PrizeClaimed(msg.sender, amount);
    }

    /// @notice 래플 취소 (오너 전용, 추첨 전에만 가능)
    function cancel() external onlyOwner {
        if (winnerDrawn) revert AlreadyDrawn();
        cancelled = true;
        emit RaffleCancelled();
    }

    /// @notice 취소된 래플에서 환불 수령
    function refund() external {
        if (!cancelled) revert NotCancelled();
        uint256 tickets = ticketCount[msg.sender];
        if (tickets == 0) revert NoTicketsToRefund();

        // CEI: 상태 먼저 변경
        ticketCount[msg.sender] = 0;
        uint256 amount = tickets * ticketPrice;

        (bool success,) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");

        emit Refunded(msg.sender, amount);
    }

    // -------------------------------------------------------------------------
    // View Functions
    // -------------------------------------------------------------------------

    function getParticipantCount() external view returns (uint256) {
        return participants.length;
    }

    function getPrizePool() external view returns (uint256) {
        return address(this).balance;
    }

    function getTimeLeft() external view returns (uint256) {
        if (block.timestamp >= deadline) return 0;
        return deadline - block.timestamp;
    }

    function isActive() external view returns (bool) {
        return !cancelled && !winnerDrawn && block.timestamp < deadline && participants.length < maxTickets;
    }

    /// @notice 래플 전체 상태를 한번에 조회
    function getRaffleInfo() external view returns (
        uint256 _ticketPrice,
        uint256 _maxTickets,
        uint256 _soldTickets,
        uint256 _deadline,
        uint256 _prizePool,
        bool _winnerDrawn,
        bool _prizeClaimed,
        bool _cancelled,
        address _winner
    ) {
        return (
            ticketPrice,
            maxTickets,
            participants.length,
            deadline,
            address(this).balance,
            winnerDrawn,
            prizeClaimed,
            cancelled,
            winner
        );
    }
}
