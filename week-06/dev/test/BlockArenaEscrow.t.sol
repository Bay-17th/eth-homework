// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {BlockArenaEscrow} from "../contracts/BlockArenaEscrow.sol";

contract EscrowPlayer {
    receive() external payable {}

    function createRoom(BlockArenaEscrow escrow, bytes32 roomKey) external payable {
        escrow.createRoom{value: msg.value}(roomKey);
    }

    function joinRoom(BlockArenaEscrow escrow, bytes32 roomKey) external payable {
        escrow.joinRoom{value: msg.value}(roomKey);
    }
}

contract BlockArenaEscrowTest {
    BlockArenaEscrow private escrow;
    EscrowPlayer private creator;
    EscrowPlayer private alpha;
    EscrowPlayer private beta;

    function setUp() public {
        escrow = new BlockArenaEscrow();
        creator = new EscrowPlayer();
        alpha = new EscrowPlayer();
        beta = new EscrowPlayer();
    }

    function createDefaultRoom(bytes32 roomKey) internal {
        creator.createRoom{value: 0.5 ether}(escrow, roomKey);
    }

    function testCreateRoomStoresCreatorAndStake() public {
        bytes32 roomKey = keccak256("room-1");
        createDefaultRoom(roomKey);

        BlockArenaEscrow.FightRoom memory room = escrow.getRoom(roomKey);

        assert(room.creator == address(creator));
        assert(room.challenger == address(0));
        assert(room.stake == 0.5 ether);
        assert(uint256(room.state) == uint256(BlockArenaEscrow.RoomState.Open));
        assert(escrow.totalRooms() == 1);
        assert(escrow.openRoomsCount() == 1);
    }

    function testCreateRoomRejectsDuplicateKeys() public {
        bytes32 roomKey = keccak256("room-2");
        createDefaultRoom(roomKey);

        (bool success, ) = address(creator).call{value: 0.25 ether}(
            abi.encodeCall(EscrowPlayer.createRoom, (escrow, roomKey))
        );

        assert(!success);
    }

    function testCreateRoomRequiresStake() public {
        bytes32 roomKey = keccak256("room-3");

        (bool success, ) = address(creator).call(
            abi.encodeCall(EscrowPlayer.createRoom, (escrow, roomKey))
        );

        assert(!success);
    }

    function testJoinRoomMatchesStakeAndStoresChallenger() public {
        bytes32 roomKey = keccak256("room-4");
        createDefaultRoom(roomKey);

        alpha.joinRoom{value: 0.5 ether}(escrow, roomKey);

        BlockArenaEscrow.FightRoom memory room = escrow.getRoom(roomKey);

        assert(room.challenger == address(alpha));
        assert(uint256(room.state) == uint256(BlockArenaEscrow.RoomState.Joined));
        assert(escrow.openRoomsCount() == 0);
        assert(escrow.totalJoinedRooms() == 1);
    }

    function testCreatorCannotJoinOwnRoom() public {
        bytes32 roomKey = keccak256("room-5");
        createDefaultRoom(roomKey);

        (bool success, ) = address(creator).call{value: 0.5 ether}(
            abi.encodeCall(EscrowPlayer.joinRoom, (escrow, roomKey))
        );

        assert(!success);
    }

    function testJoinRoomRequiresMatchingStake() public {
        bytes32 roomKey = keccak256("room-6");
        createDefaultRoom(roomKey);

        (bool success, ) = address(alpha).call{value: 0.1 ether}(
            abi.encodeCall(EscrowPlayer.joinRoom, (escrow, roomKey))
        );

        assert(!success);
    }

    function testJoinRoomRejectsMissingRoom() public {
        bytes32 roomKey = keccak256("room-7");

        (bool success, ) = address(alpha).call{value: 0.5 ether}(
            abi.encodeCall(EscrowPlayer.joinRoom, (escrow, roomKey))
        );

        assert(!success);
    }

    function testJoinRoomRejectsAlreadyMatchedRoom() public {
        bytes32 roomKey = keccak256("room-8");
        createDefaultRoom(roomKey);
        alpha.joinRoom{value: 0.5 ether}(escrow, roomKey);

        (bool success, ) = address(beta).call{value: 0.5 ether}(
            abi.encodeCall(EscrowPlayer.joinRoom, (escrow, roomKey))
        );

        assert(!success);
    }
}
