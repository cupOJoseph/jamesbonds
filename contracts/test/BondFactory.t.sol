// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/BondFactory.sol";
import "../src/BondVault.sol";
import "../src/BondToken.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockERC20 is ERC20 {
    uint8 private _decimals;

    constructor(string memory name, string memory symbol, uint8 decimals_) ERC20(name, symbol) {
        _decimals = decimals_;
    }

    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }

    function decimals() public view override returns (uint8) {
        return _decimals;
    }
}

contract BondFactoryTest is Test {
    BondFactory factory;
    MockERC20 usdc;
    MockERC20 weth;

    address alice = address(0x1);
    address bob = address(0x2);

    function setUp() public {
        // Deploy mock tokens
        usdc = new MockERC20("USD Coin", "USDC", 6);
        weth = new MockERC20("Wrapped Ether", "WETH", 18);

        // Deploy factory with default tokens
        address[] memory tokens = new address[](2);
        tokens[0] = address(usdc);
        tokens[1] = address(weth);

        uint256[] memory prices = new uint256[](2);
        prices[0] = 1e18; // USDC = $1
        prices[1] = 3000e18; // WETH = $3000

        factory = new BondFactory(tokens, prices);
    }

    function test_CreateBond() public {
        vm.prank(alice);
        (address token, address vault) = factory.createBond("Alice Bond", "ALICE");

        assertTrue(token != address(0));
        assertTrue(vault != address(0));

        BondToken bondToken = BondToken(token);
        assertEq(bondToken.name(), "Alice Bond");
        assertEq(bondToken.symbol(), "ALICE");
        assertEq(bondToken.issuer(), alice);
        assertEq(bondToken.vault(), vault);

        BondVault bondVault = BondVault(vault);
        assertEq(bondVault.issuer(), alice);
        assertEq(address(bondVault.bondToken()), token);
    }

    function test_CannotCreateTwoBonds() public {
        vm.startPrank(alice);
        factory.createBond("Alice Bond", "ALICE");
        
        vm.expectRevert("Already created bond");
        factory.createBond("Alice Bond 2", "ALICE2");
        vm.stopPrank();
    }

    function test_DepositAndWithdraw() public {
        // Create bond
        vm.prank(alice);
        (address token, address vault) = factory.createBond("Alice Bond", "ALICE");

        BondToken bondToken = BondToken(token);
        BondVault bondVault = BondVault(vault);

        // Mint USDC to bob
        usdc.mint(bob, 1000e6);

        // Bob deposits 1000 USDC
        vm.startPrank(bob);
        usdc.approve(vault, 1000e6);
        bondVault.deposit(address(usdc), 1000e6);
        vm.stopPrank();

        // Bob should have bond tokens worth $1000
        assertEq(bondToken.balanceOf(bob), 1000e18);

        // Bob withdraws half
        vm.prank(bob);
        bondVault.withdraw(500e18);

        assertEq(bondToken.balanceOf(bob), 500e18);
        assertEq(usdc.balanceOf(bob), 500e6);
    }

    function test_MultiTokenDeposit() public {
        vm.prank(alice);
        (address token, address vault) = factory.createBond("Alice Bond", "ALICE");

        BondToken bondToken = BondToken(token);
        BondVault bondVault = BondVault(vault);

        // Mint tokens to bob
        usdc.mint(bob, 1000e6);
        weth.mint(bob, 1e18);

        vm.startPrank(bob);
        
        // Deposit 1000 USDC ($1000)
        usdc.approve(vault, 1000e6);
        bondVault.deposit(address(usdc), 1000e6);
        assertEq(bondToken.balanceOf(bob), 1000e18);

        // Deposit 1 WETH ($3000)
        weth.approve(vault, 1e18);
        bondVault.deposit(address(weth), 1e18);
        
        // Total deposited: $4000, so bob should have 4000 bonds
        assertEq(bondToken.balanceOf(bob), 4000e18);
        
        vm.stopPrank();

        // Vault should have both tokens
        assertEq(bondVault.getTotalVaultValueUSD(), 4000e18);
    }

    function test_ProRataWithdraw() public {
        vm.prank(alice);
        (, address vault) = factory.createBond("Alice Bond", "ALICE");

        BondVault bondVault = BondVault(vault);

        // Bob and Charlie each deposit
        usdc.mint(bob, 1000e6);
        usdc.mint(address(0x3), 1000e6);

        vm.prank(bob);
        usdc.approve(vault, 1000e6);
        vm.prank(bob);
        bondVault.deposit(address(usdc), 1000e6);

        address charlie = address(0x3);
        vm.prank(charlie);
        usdc.approve(vault, 1000e6);
        vm.prank(charlie);
        bondVault.deposit(address(usdc), 1000e6);

        // Bob withdraws 50% of his bonds
        vm.prank(bob);
        bondVault.withdraw(500e18);

        // Bob should get 25% of total pool (500 USDC)
        assertEq(usdc.balanceOf(bob), 500e6);
    }
}
