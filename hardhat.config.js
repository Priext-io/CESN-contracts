require("@nomicfoundation/hardhat-toolbox");
require("@nomicfoundation/hardhat-verify");
require("@nomicfoundation/hardhat-ethers");
require("hardhat-gas-reporter");
require("solidity-coverage");
require("dotenv").config();

// ✅ SECURE: Use environment variables without exposing them
const accounts = process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [];

// WARNING: No validation in config — validate in deployment script instead
// This prevents any accidental logging of sensitive data

// Remove trailing spaces from RPC URLs
const BSC_TESTNET_RPC = (process.env.BSC_TESTNET_RPC || "https://data-seed-prebsc-1-s1.binance.org:8545").trim();
const BSC_MAINNET_RPC = (process.env.BSC_MAINNET_RPC || "https://bsc-dataseed.binance.org").trim();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      },
      viaIR: false
    }
  },

  networks: {
    bscTestnet: {
      url: BSC_TESTNET_RPC,
      chainId: 97,
      gasPrice: 20000000000,
      accounts: accounts,
      timeout: 60000,
      httpHeaders: {
        "User-Agent": "Precision-Protocol/1.0"
      }
    },

    bscMainnet: {
      url: BSC_MAINNET_RPC,
      chainId: 56,
      gasPrice: 5000000000,
      accounts: accounts,
      timeout: 60000,
      httpHeaders: {
        "User-Agent": "Precision-Protocol/1.0"
      }
    },

    localhost: {
      url: "http://127.0.0.1:8545",
      timeout: 60000
    },

    hardhat: {
      chainId: 31337,
      gasPrice: 875000000,
      initialBaseFeePerGas: 0,
      accounts: {
        mnemonic: "test test test test test test test test test test test junk",
        path: "m/44'/60'/0'/0",
        initialIndex: 0,
        count: 20
      }
    }
  },

  etherscan: {
    apiKey: {
      bsc: process.env.BSCSCAN_API_KEY || "",
      bscTestnet: process.env.BSCSCAN_API_KEY || ""
    },
    customChains: [
      {
        network: "bscTestnet",
        chainId: 97,
        urls: {
          apiURL: "https://api-testnet.bscscan.com/api",
          browserURL: "https://testnet.bscscan.com"
        }
      }
    ]
  },

  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "USD",
    coinmarketcap: process.env.COINMARKETCAP_API_KEY || "",
    outputFile: "gas-report.txt",
    noColors: false,
    src: "./contracts"
  },

  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
    coverage: "./coverage"
  },

  mocha: {
    timeout: 40000,
    bail: false,
    reporter: "spec"
  }
};

// ✅ Silent startup (no private key exposure)