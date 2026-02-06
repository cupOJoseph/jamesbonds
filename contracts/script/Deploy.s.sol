// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/BondFactory.sol";

contract DeployScript is Script {
    // Base Mainnet Token Addresses
    address constant USDC = 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913;
    address constant WETH = 0x4200000000000000000000000000000000000006;
    address constant WSTETH = 0xc1CBa3fCea344f92D9239c08C0568f6F2F0ee452;
    address constant CBETH = 0x2Ae3F1Ec7F1F5012CFEab0185bfc7aa3cf0DEc22;
    address constant DAI = 0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb;
    address constant USDBC = 0xd9aAEc86B65D86f6A7B5B1b0c42FFA531710b6CA;
    address constant AERO = 0x940181a94A35A4569E4529A3CDfB74e38FD98631;

    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        // Default tokens and their USD prices (18 decimals)
        address[] memory tokens = new address[](7);
        uint256[] memory prices = new uint256[](7);

        tokens[0] = USDC;
        prices[0] = 1e18; // $1

        tokens[1] = WETH;
        prices[1] = 3000e18; // $3000

        tokens[2] = WSTETH;
        prices[2] = 3400e18; // $3400

        tokens[3] = CBETH;
        prices[3] = 3100e18; // $3100

        tokens[4] = DAI;
        prices[4] = 1e18; // $1

        tokens[5] = USDBC;
        prices[5] = 1e18; // $1

        tokens[6] = AERO;
        prices[6] = 1.5e18; // $1.50

        BondFactory factory = new BondFactory(tokens, prices);

        console.log("BondFactory deployed at:", address(factory));

        vm.stopBroadcast();
    }
}
