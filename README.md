# Precision ($CESN)

**Capital-backed finality for prediction markets — testnet-ready**

A solo-built protocol that replaces multisig arbitration with economic finality on BNB Chain.

## How It Works

- ✅ **Proposers** bond 1% of market size  
- ✅ **Challengers** can dispute with 2x bond  
- ✅ **100% slashing** to winner  
- ✅ **24–48h settlement**  
- ❌ **No committees. No governance. No admin keys.**

## Current Status

- **Network**: BNB Chain Testnet (Chain ID: 97)  
- **Deployer**: `0x9FFad117Ca7A04630d7d7022D6734f83050B7707`  
- **State**: Contracts compiled, **awaiting testnet BNB to deploy**  
- **Audit**:  **not professionally audited yet**  
- **Built by**: @Priext-io (first prediction market protocol)  

## Contracts (5 core)

| Contract | Purpose |
|---------|--------|
| `BondEscrow.sol` | Holds bonds, executes slashing |
| `FinalityEngine.sol` | Manages proposals & finalization |
| `DisputeModule.sol` | Handles disputes, enforces penalties |
| `PCSAlignmentGuard.sol` | Validates 2-of-3 oracle signatures |
| `CESNToken.sol` | 100M fixed supply, for bonding |

**Total**: ~600 lines of Solidity (0.8.20)  
**Note**: `CESNStaking.sol` exists but **not used in V1**

## Deploy to Testnet

```bash
# 1. Clone and setup
git clone https://github.com/Priext-io/CESN-contracts.git 
cd CESN-contracts
npm ci

# 2. Create .env (NEVER commit this file!)
echo "PRIVATE_KEY=0xYOUR_TESTNET_KEY" &gt; .env
echo "BSC_TESTNET_RPC=https://data-seed-prebsc-1-s1.binance.org:8545" &gt;&gt; .env
echo "ORACLE_1=0xYOUR_ORACLE_ADDRESS" &gt;&gt; .env
echo "ORACLE_2=0xYOUR_ORACLE_ADDRESS" &gt;&gt; .env
echo "ORACLE_3=0xYOUR_ORACLE_ADDRESS" &gt;&gt; .env

# 3. Compile
npx hardhat compile

# 4. Deploy
npx hardhat run scripts/deploy.js --network bscTestnet

# 5. Verify contracts (optional)
npx hardhat verify --network bscTestnet &lt;CONTRACT_ADDRESS&gt;