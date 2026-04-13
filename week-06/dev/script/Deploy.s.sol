// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import "forge-std/Script.sol";
import "../src/MilestoneFundingFactory.sol";

contract DeployFactory is Script {
    function run() external {
        vm.startBroadcast();

        MilestoneFundingFactory factory = new MilestoneFundingFactory();
        console.log("Deployed Factory at:", address(factory));

        vm.stopBroadcast();
    }
}
