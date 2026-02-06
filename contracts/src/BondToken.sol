// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title BondToken
 * @notice ERC20 token representing shares in a user's bond vault
 * @dev Only the vault can mint/burn tokens
 */
contract BondToken is ERC20 {
    address public immutable vault;
    address public immutable issuer;

    error OnlyVault();

    modifier onlyVault() {
        if (msg.sender != vault) revert OnlyVault();
        _;
    }

    constructor(
        string memory name,
        string memory symbol,
        address _issuer,
        address _vault
    ) ERC20(name, symbol) {
        issuer = _issuer;
        vault = _vault;
    }

    function mint(address to, uint256 amount) external onlyVault {
        _mint(to, amount);
    }

    function burn(address from, uint256 amount) external onlyVault {
        _burn(from, amount);
    }
}
