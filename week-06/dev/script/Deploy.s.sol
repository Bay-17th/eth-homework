// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Script, console} from "forge-std/Script.sol";
import {Raffle} from "../src/Raffle.sol";

contract DeployRaffle is Script {
    function run() external {
        uint256 ticketPrice = 0.001 ether; // 1 티켓 = 0.001 ETH
        uint256 maxTickets = 100;
        uint256 duration = 7 days;

        vm.startBroadcast();

        Raffle raffle = new Raffle(ticketPrice, maxTickets, duration);

        console.log("Raffle deployed at:", address(raffle));
        console.log("Ticket price:", ticketPrice);
        console.log("Max tickets:", maxTickets);
        console.log("Deadline:", block.timestamp + duration);

        vm.stopBroadcast();
    }
}
