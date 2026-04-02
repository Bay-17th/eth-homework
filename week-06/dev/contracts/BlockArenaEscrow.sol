// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

contract BlockArenaEscrow {
    uint256 public totalRooms;
    uint256 public openRoomsCount;
    uint256 public totalJoinedRooms;

    enum RoomState {
        None,
        Open,
        Joined
    }

    struct FightRoom {
        address creator;
        address challenger;
        uint256 stake;
        RoomState state;
    }

    mapping(bytes32 => FightRoom) private rooms;

    event RoomCreated(bytes32 indexed roomKey, address indexed creator, uint256 stake);
    event RoomJoined(bytes32 indexed roomKey, address indexed creator, address indexed challenger, uint256 totalPot);

    function createRoom(bytes32 roomKey) external payable {
        require(rooms[roomKey].creator == address(0), "ROOM_EXISTS");
        require(msg.value > 0, "STAKE_REQUIRED");

        rooms[roomKey] = FightRoom({
            creator: msg.sender,
            challenger: address(0),
            stake: msg.value,
            state: RoomState.Open
        });

        totalRooms += 1;
        openRoomsCount += 1;

        emit RoomCreated(roomKey, msg.sender, msg.value);
    }

    function joinRoom(bytes32 roomKey) external payable {
        FightRoom storage room = rooms[roomKey];

        require(room.creator != address(0), "ROOM_MISSING");
        require(room.state == RoomState.Open, "BAD_STATE");
        require(msg.sender != room.creator, "CREATOR_CANNOT_JOIN");
        require(room.challenger == address(0), "ROOM_FULL");
        require(msg.value == room.stake, "BAD_STAKE");

        room.challenger = msg.sender;
        room.state = RoomState.Joined;
        openRoomsCount -= 1;
        totalJoinedRooms += 1;

        emit RoomJoined(roomKey, room.creator, msg.sender, room.stake * 2);
    }

    function getRoom(bytes32 roomKey) external view returns (FightRoom memory) {
        return rooms[roomKey];
    }
}
