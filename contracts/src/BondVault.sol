// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./BondToken.sol";

/**
 * @title BondVault
 * @notice Vault that holds whitelisted assets and issues bond tokens
 * @dev Depositors receive bond tokens pro-rata to their deposit value
 */
contract BondVault is ReentrancyGuard {
    using SafeERC20 for IERC20;

    BondToken public bondToken;
    address public immutable issuer;
    address public immutable factory;
    bool public initialized;
    
    // Whitelisted tokens that can be deposited
    mapping(address => bool) public allowedTokens;
    address[] public tokenList;
    
    // Price feeds (simplified: 1:1 for stablecoins, configurable for others)
    mapping(address => uint256) public tokenPriceUSD; // 18 decimals
    
    // Track deposits per token
    mapping(address => uint256) public tokenBalances;

    event Deposit(address indexed depositor, address indexed token, uint256 amount, uint256 bondsMinted);
    event Withdraw(address indexed withdrawer, uint256 bondsRedeemed, uint256 valueUSD);
    event TokenAdded(address indexed token, uint256 priceUSD);
    event TokenRemoved(address indexed token);
    event PriceUpdated(address indexed token, uint256 newPriceUSD);

    error NotIssuer();
    error NotFactory();
    error AlreadyInitialized();
    error NotInitialized();
    error TokenNotAllowed();
    error ZeroAmount();
    error InsufficientBonds();

    modifier onlyIssuer() {
        if (msg.sender != issuer) revert NotIssuer();
        _;
    }

    modifier onlyFactory() {
        if (msg.sender != factory) revert NotFactory();
        _;
    }

    modifier whenInitialized() {
        if (!initialized) revert NotInitialized();
        _;
    }

    constructor(
        address _issuer,
        address _bondToken,
        address[] memory _allowedTokens,
        uint256[] memory _prices
    ) {
        issuer = _issuer;
        factory = msg.sender;
        
        if (_bondToken != address(0)) {
            bondToken = BondToken(_bondToken);
            initialized = true;
        }
        
        require(_allowedTokens.length == _prices.length, "Length mismatch");
        
        for (uint256 i = 0; i < _allowedTokens.length; i++) {
            allowedTokens[_allowedTokens[i]] = true;
            tokenPriceUSD[_allowedTokens[i]] = _prices[i];
            tokenList.push(_allowedTokens[i]);
        }
    }

    /**
     * @notice Set the bond token address (called by factory after deployment)
     */
    function setBondToken(address _bondToken) external onlyFactory {
        if (initialized) revert AlreadyInitialized();
        bondToken = BondToken(_bondToken);
        initialized = true;
    }

    /**
     * @notice Deposit tokens into the vault and receive bond tokens
     * @param token The token to deposit
     * @param amount The amount to deposit
     */
    function deposit(address token, uint256 amount) external nonReentrant whenInitialized {
        if (!allowedTokens[token]) revert TokenNotAllowed();
        if (amount == 0) revert ZeroAmount();

        // Calculate bond tokens to mint BEFORE updating balances
        uint256 valueUSD = getTokenValueUSD(token, amount);
        uint256 bondsToMint = calculateBondsForDeposit(valueUSD);

        // Now transfer and update balances
        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        tokenBalances[token] += amount;

        bondToken.mint(msg.sender, bondsToMint);

        emit Deposit(msg.sender, token, amount, bondsToMint);
    }

    /**
     * @notice Withdraw by burning bond tokens
     * @param bondAmount Amount of bond tokens to redeem
     */
    function withdraw(uint256 bondAmount) external nonReentrant whenInitialized {
        if (bondAmount == 0) revert ZeroAmount();
        if (bondToken.balanceOf(msg.sender) < bondAmount) revert InsufficientBonds();

        uint256 totalBonds = bondToken.totalSupply();
        uint256 sharePercent = (bondAmount * 1e18) / totalBonds;

        // Burn bonds first
        bondToken.burn(msg.sender, bondAmount);

        // Send pro-rata share of each token
        uint256 totalValueUSD = 0;
        for (uint256 i = 0; i < tokenList.length; i++) {
            address token = tokenList[i];
            uint256 tokenBalance = tokenBalances[token];
            
            if (tokenBalance > 0) {
                uint256 tokenShare = (tokenBalance * sharePercent) / 1e18;
                if (tokenShare > 0) {
                    tokenBalances[token] -= tokenShare;
                    IERC20(token).safeTransfer(msg.sender, tokenShare);
                    totalValueUSD += getTokenValueUSD(token, tokenShare);
                }
            }
        }

        emit Withdraw(msg.sender, bondAmount, totalValueUSD);
    }

    /**
     * @notice Get USD value of token amount (18 decimals)
     */
    function getTokenValueUSD(address token, uint256 amount) public view returns (uint256) {
        uint256 price = tokenPriceUSD[token];
        uint8 decimals = _getTokenDecimals(token);
        return (amount * price) / (10 ** decimals);
    }

    /**
     * @notice Calculate bonds to mint for a given USD deposit value
     * @dev If vault is empty, 1 USD = 1 bond. Otherwise pro-rata.
     */
    function calculateBondsForDeposit(uint256 valueUSD) public view returns (uint256) {
        uint256 totalBonds = bondToken.totalSupply();
        
        if (totalBonds == 0) {
            return valueUSD; // 1:1 for first deposit
        }

        uint256 totalVaultValue = getTotalVaultValueUSD();
        return (valueUSD * totalBonds) / totalVaultValue;
    }

    /**
     * @notice Get total vault value in USD (18 decimals)
     */
    function getTotalVaultValueUSD() public view returns (uint256) {
        uint256 total = 0;
        for (uint256 i = 0; i < tokenList.length; i++) {
            address token = tokenList[i];
            total += getTokenValueUSD(token, tokenBalances[token]);
        }
        return total;
    }

    /**
     * @notice Get current bond price in USD
     */
    function getBondPriceUSD() external view returns (uint256) {
        uint256 totalBonds = bondToken.totalSupply();
        if (totalBonds == 0) return 1e18;
        return (getTotalVaultValueUSD() * 1e18) / totalBonds;
    }

    // ============ Issuer Functions ============

    function addToken(address token, uint256 priceUSD) external onlyIssuer {
        if (!allowedTokens[token]) {
            allowedTokens[token] = true;
            tokenList.push(token);
        }
        tokenPriceUSD[token] = priceUSD;
        emit TokenAdded(token, priceUSD);
    }

    function removeToken(address token) external onlyIssuer {
        allowedTokens[token] = false;
        emit TokenRemoved(token);
    }

    function updatePrice(address token, uint256 newPriceUSD) external onlyIssuer {
        tokenPriceUSD[token] = newPriceUSD;
        emit PriceUpdated(token, newPriceUSD);
    }

    function getTokenList() external view returns (address[] memory) {
        return tokenList;
    }

    function _getTokenDecimals(address token) internal view returns (uint8) {
        try IERC20Metadata(token).decimals() returns (uint8 decimals) {
            return decimals;
        } catch {
            return 18;
        }
    }
}
