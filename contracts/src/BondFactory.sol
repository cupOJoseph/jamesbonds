// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./BondToken.sol";
import "./BondVault.sol";

/**
 * @title BondFactory
 * @notice Factory to deploy personal bond token + vault pairs
 */
contract BondFactory {
    struct Bond {
        address issuer;
        address token;
        address vault;
        string name;
        uint256 createdAt;
    }

    Bond[] public bonds;
    mapping(address => Bond) public bondByIssuer;
    mapping(address => bool) public hasCreatedBond;

    // Default allowed tokens on Base
    address[] public defaultTokens;
    uint256[] public defaultPrices;

    event BondCreated(
        address indexed issuer,
        address indexed token,
        address indexed vault,
        string name
    );

    constructor(address[] memory _defaultTokens, uint256[] memory _defaultPrices) {
        require(_defaultTokens.length == _defaultPrices.length, "Length mismatch");
        defaultTokens = _defaultTokens;
        defaultPrices = _defaultPrices;
    }

    /**
     * @notice Create a personal bond token and vault
     * @param name The bond name (e.g., "Alice's Bond")
     * @param symbol The token symbol (e.g., "ALICE")
     */
    function createBond(
        string calldata name,
        string calldata symbol
    ) external returns (address token, address vault) {
        require(!hasCreatedBond[msg.sender], "Already created bond");

        // Deploy vault first with placeholder token
        BondVault bondVault = new BondVault(
            msg.sender,
            address(0), // placeholder, will be set
            defaultTokens,
            defaultPrices
        );
        vault = address(bondVault);

        // Deploy token pointing to vault
        BondToken bondToken = new BondToken(name, symbol, msg.sender, vault);
        token = address(bondToken);

        // Initialize vault with token address
        bondVault.setBondToken(token);

        Bond memory newBond = Bond({
            issuer: msg.sender,
            token: token,
            vault: vault,
            name: name,
            createdAt: block.timestamp
        });

        bonds.push(newBond);
        bondByIssuer[msg.sender] = newBond;
        hasCreatedBond[msg.sender] = true;

        emit BondCreated(msg.sender, token, vault, name);
    }

    function getBondCount() external view returns (uint256) {
        return bonds.length;
    }

    function getAllBonds() external view returns (Bond[] memory) {
        return bonds;
    }

    function getDefaultTokens() external view returns (address[] memory, uint256[] memory) {
        return (defaultTokens, defaultPrices);
    }
}
