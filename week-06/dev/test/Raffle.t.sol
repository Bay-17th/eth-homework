// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Test, console} from "forge-std/Test.sol";
import {Raffle} from "../src/Raffle.sol";

contract RaffleTest is Test {
    Raffle raffle;

    address owner = address(0x1);
    address alice = address(0x2);
    address bob = address(0x3);
    address charlie = address(0x4);

    uint256 constant TICKET_PRICE = 0.01 ether;
    uint256 constant MAX_TICKETS = 10;
    uint256 constant DURATION = 1 days;

    function setUp() public {
        vm.prank(owner);
        raffle = new Raffle(TICKET_PRICE, MAX_TICKETS, DURATION);

        vm.deal(alice, 1 ether);
        vm.deal(bob, 1 ether);
        vm.deal(charlie, 1 ether);
    }

    // -------------------------------------------------------------------------
    // 1. 티켓 구매
    // -------------------------------------------------------------------------

    function test_BuyTicket_Success() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE}(1);

        assertEq(raffle.ticketCount(alice), 1);
        assertEq(raffle.getParticipantCount(), 1);
        assertEq(raffle.getPrizePool(), TICKET_PRICE);
    }

    function test_BuyMultipleTickets() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE * 3}(3);

        assertEq(raffle.ticketCount(alice), 3);
        assertEq(raffle.getParticipantCount(), 3);
    }

    function test_BuyTicket_RevertWrongAmount() public {
        vm.prank(alice);
        vm.expectRevert(Raffle.WrongAmount.selector);
        raffle.buyTicket{value: TICKET_PRICE - 1}(1);
    }

    function test_BuyTicket_RevertAfterDeadline() public {
        vm.warp(block.timestamp + DURATION + 1);

        vm.prank(alice);
        vm.expectRevert(Raffle.RaffleNotActive.selector);
        raffle.buyTicket{value: TICKET_PRICE}(1);
    }

    function test_BuyTicket_RevertWhenSoldOut() public {
        // 10장 다 팔기
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE * MAX_TICKETS}(MAX_TICKETS);

        vm.prank(bob);
        vm.expectRevert(Raffle.TicketsSoldOut.selector);
        raffle.buyTicket{value: TICKET_PRICE}(1);
    }

    // -------------------------------------------------------------------------
    // 2. 당첨자 추첨
    // -------------------------------------------------------------------------

    function test_DrawWinner_AfterDeadline() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE}(1);

        vm.warp(block.timestamp + DURATION + 1);

        vm.prank(owner);
        raffle.drawWinner();

        assertTrue(raffle.winnerDrawn());
        assertEq(raffle.winner(), alice); // 참가자가 1명이면 무조건 당첨
    }

    function test_DrawWinner_WhenSoldOut() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE * MAX_TICKETS}(MAX_TICKETS);

        // 마감 전이어도 매진이면 추첨 가능
        vm.prank(owner);
        raffle.drawWinner();

        assertTrue(raffle.winnerDrawn());
    }

    function test_DrawWinner_RevertNotOwner() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE}(1);

        vm.warp(block.timestamp + DURATION + 1);

        vm.prank(alice);
        vm.expectRevert(Raffle.NotOwner.selector);
        raffle.drawWinner();
    }

    function test_DrawWinner_RevertBeforeDeadline() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE}(1);

        vm.prank(owner);
        vm.expectRevert(Raffle.RaffleNotEnded.selector);
        raffle.drawWinner();
    }

    function test_DrawWinner_RevertNoParticipants() public {
        vm.warp(block.timestamp + DURATION + 1);

        vm.prank(owner);
        vm.expectRevert(Raffle.NoParticipants.selector);
        raffle.drawWinner();
    }

    // -------------------------------------------------------------------------
    // 3. 상금 수령
    // -------------------------------------------------------------------------

    function test_ClaimPrize_Success() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE}(1);

        vm.warp(block.timestamp + DURATION + 1);
        vm.prank(owner);
        raffle.drawWinner();

        uint256 balanceBefore = alice.balance;
        vm.prank(alice);
        raffle.claimPrize();

        assertEq(alice.balance, balanceBefore + TICKET_PRICE);
        assertTrue(raffle.prizeClaimed());
        assertEq(address(raffle).balance, 0);
    }

    function test_ClaimPrize_RevertNotWinner() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE}(1);

        vm.warp(block.timestamp + DURATION + 1);
        vm.prank(owner);
        raffle.drawWinner();

        vm.prank(bob);
        vm.expectRevert(Raffle.NotWinner.selector);
        raffle.claimPrize();
    }

    function test_ClaimPrize_RevertDoubleClaim() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE}(1);

        vm.warp(block.timestamp + DURATION + 1);
        vm.prank(owner);
        raffle.drawWinner();

        vm.prank(alice);
        raffle.claimPrize();

        vm.prank(alice);
        vm.expectRevert(Raffle.PrizeAlreadyClaimed.selector);
        raffle.claimPrize();
    }

    // -------------------------------------------------------------------------
    // 4. 취소 및 환불
    // -------------------------------------------------------------------------

    function test_Cancel_AndRefund() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE * 2}(2);

        vm.prank(bob);
        raffle.buyTicket{value: TICKET_PRICE}(1);

        vm.prank(owner);
        raffle.cancel();

        assertTrue(raffle.cancelled());

        uint256 aliceBalanceBefore = alice.balance;
        vm.prank(alice);
        raffle.refund();

        assertEq(alice.balance, aliceBalanceBefore + TICKET_PRICE * 2);
        assertEq(raffle.ticketCount(alice), 0);
    }

    function test_Refund_RevertNotCancelled() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE}(1);

        vm.prank(alice);
        vm.expectRevert(Raffle.NotCancelled.selector);
        raffle.refund();
    }

    function test_Refund_RevertNoTickets() public {
        vm.prank(owner);
        raffle.cancel();

        vm.prank(bob);
        vm.expectRevert(Raffle.NoTicketsToRefund.selector);
        raffle.refund();
    }

    // -------------------------------------------------------------------------
    // 5. View 함수 & 통합
    // -------------------------------------------------------------------------

    function test_GetRaffleInfo() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE * 2}(2);

        (
            uint256 price,
            uint256 maxT,
            uint256 sold,
            ,
            uint256 pool,
            bool drawn,
            bool claimed,
            bool isCancelled,
            address w
        ) = raffle.getRaffleInfo();

        assertEq(price, TICKET_PRICE);
        assertEq(maxT, MAX_TICKETS);
        assertEq(sold, 2);
        assertEq(pool, TICKET_PRICE * 2);
        assertFalse(drawn);
        assertFalse(claimed);
        assertFalse(isCancelled);
        assertEq(w, address(0));
    }

    function test_IsActive_Lifecycle() public {
        assertTrue(raffle.isActive());

        vm.warp(block.timestamp + DURATION + 1);
        assertFalse(raffle.isActive()); // 마감 후

        // 새 래플 - 매진으로 비활성화
        vm.prank(owner);
        Raffle raffle2 = new Raffle(TICKET_PRICE, 1, DURATION);
        vm.prank(alice);
        raffle2.buyTicket{value: TICKET_PRICE}(1);
        assertFalse(raffle2.isActive()); // 매진
    }

    function test_MultipleParticipants_WinnerInParticipants() public {
        vm.prank(alice);
        raffle.buyTicket{value: TICKET_PRICE * 3}(3);

        vm.prank(bob);
        raffle.buyTicket{value: TICKET_PRICE * 3}(3);

        vm.prank(charlie);
        raffle.buyTicket{value: TICKET_PRICE * 4}(4);

        // 매진 → 추첨
        vm.prank(owner);
        raffle.drawWinner();

        address w = raffle.winner();
        assertTrue(w == alice || w == bob || w == charlie);
    }
}
