// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "forge-std/Script.sol";
import "../src/EthPrediction.sol";

contract DeployScript is Script {
    function run() external {
        vm.startBroadcast();

        // 🌟 Pyth Network Sepolia 설정값 (고정)
        address pythSepoliaAddress = 0xDd24F84d36BF92C65F92307595335bdFab5Bbd21;
        bytes32 ethUsdPriceId = 0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace;

        EthPrediction prediction = new EthPrediction(pythSepoliaAddress, ethUsdPriceId);

        console.log("EthPrediction deployed at:", address(prediction));

        vm.stopBroadcast();
    }
}