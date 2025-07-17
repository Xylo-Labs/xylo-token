require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// Etherscan V2 API를 위한 커스텀 verify 태스크
task("verify-v2", "Verify contract using Etherscan V2 API")
  .addParam("address", "Contract address")
  .addOptionalParam("args", "Constructor arguments")
  .setAction(async (taskArgs, hre) => {
    const { verifyContractV2 } = require("./scripts/verify-v2");

    const constructorArgs = taskArgs.args ? JSON.parse(taskArgs.args) : [];

    await verifyContractV2(taskArgs.address, constructorArgs);
  });

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      viaIR: true,
      evmVersion: "london",
    },
  },

  networks: {
    hardhat: {
      chainId: 31337,
      gas: "auto",
      gasPrice: "auto",
      accounts: {
        mnemonic: "test test test test test test test test test test test junk",
        count: 10,
        accountsBalance: "10000000000000000000000",
      },
    },

    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
      gas: "auto",
      gasPrice: "auto",
    },

    bsc: {
      url: "https://bsc-dataseed1.binance.org/",
      chainId: 56,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gas: "auto",
      gasPrice: 5000000000,
      timeout: 300000,
      confirmations: 3,
    },

    bscTestnet: {
      url: "https://data-seed-prebsc-1-s1.binance.org:8545/",
      chainId: 97,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gas: "auto",
      gasPrice: 10000000000,
      timeout: 300000,
      confirmations: 1,
    },

    mainnet: {
      url:
        process.env.MAINNET_URL ||
        "https://mainnet.infura.io/v3/YOUR-PROJECT-ID",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },

    polygon: {
      url: process.env.POLYGON_URL || "https://polygon-rpc.com/",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gasPrice: 300000000000,
    },

    arbitrumOne: {
      url: process.env.ARBITRUM_URL || "https://arb1.arbitrum.io/rpc",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },

    optimisticEthereum: {
      url: process.env.OPTIMISM_URL || "https://mainnet.optimism.io/",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },

    avalanche: {
      url: process.env.AVALANCHE_URL || "https://api.avax.network/ext/bc/C/rpc",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },

    base: {
      url: process.env.BASE_URL || "https://mainnet.base.org",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
  },

  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },

  mocha: {
    timeout: 300000,
    reporter: "spec",
    slow: 5000,
  },

  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "USD",
    gasPrice: 15,
    token: "BNB",
    coinmarketcap: process.env.COINMARKETCAP_API_KEY,
  },

  etherscan: {
    apiKey: {
      // 모든 체인에 대해 단일 API 키 사용
      // Ethereum
      mainnet: process.env.SCAN_API_KEY,
      sepolia: process.env.SCAN_API_KEY,
      goerli: process.env.SCAN_API_KEY,

      // BSC
      bsc: process.env.SCAN_API_KEY,
      bscTestnet: process.env.SCAN_API_KEY,

      // Polygon
      polygon: process.env.SCAN_API_KEY,
      polygonMumbai: process.env.SCAN_API_KEY,

      // Arbitrum
      arbitrumOne: process.env.SCAN_API_KEY,
      arbitrumGoerli: process.env.SCAN_API_KEY,

      // Optimism
      optimisticEthereum: process.env.SCAN_API_KEY,
      optimisticGoerli: process.env.SCAN_API_KEY,

      // Avalanche
      avalanche: process.env.SCAN_API_KEY,
      avalancheFujiTestnet: process.env.SCAN_API_KEY,

      // Fantom
      opera: process.env.SCAN_API_KEY,
      ftmTestnet: process.env.SCAN_API_KEY,

      // Base
      base: process.env.SCAN_API_KEY,
      baseGoerli: process.env.SCAN_API_KEY,

      // Linea
      linea: process.env.SCAN_API_KEY,
      lineaTestnet: process.env.SCAN_API_KEY,

      // Scroll
      scroll: process.env.SCAN_API_KEY,
      scrollSepolia: process.env.SCAN_API_KEY,

      // Mantle
      mantle: process.env.SCAN_API_KEY,
      mantleTestnet: process.env.SCAN_API_KEY,
    },
    customChains: [
      {
        network: "linea",
        chainId: 59144,
        urls: {
          apiURL: "https://api.lineascan.build/api",
          browserURL: "https://lineascan.build/",
        },
      },
      {
        network: "lineaTestnet",
        chainId: 59140,
        urls: {
          apiURL: "https://api-testnet.lineascan.build/api",
          browserURL: "https://goerli.lineascan.build/",
        },
      },
      {
        network: "scroll",
        chainId: 534352,
        urls: {
          apiURL: "https://api.scrollscan.com/api",
          browserURL: "https://scrollscan.com/",
        },
      },
      {
        network: "scrollSepolia",
        chainId: 534351,
        urls: {
          apiURL: "https://api-sepolia.scrollscan.com/api",
          browserURL: "https://sepolia.scrollscan.com/",
        },
      },
      {
        network: "mantle",
        chainId: 5000,
        urls: {
          apiURL: "https://api.mantlescan.xyz/api",
          browserURL: "https://mantlescan.xyz/",
        },
      },
      {
        network: "mantleTestnet",
        chainId: 5001,
        urls: {
          apiURL: "https://api-testnet.mantlescan.xyz/api",
          browserURL: "https://testnet.mantlescan.xyz/",
        },
      },
      {
        network: "base",
        chainId: 8453,
        urls: {
          apiURL: "https://api.basescan.org/api",
          browserURL: "https://basescan.org/",
        },
      },
      {
        network: "baseGoerli",
        chainId: 84531,
        urls: {
          apiURL: "https://api-goerli.basescan.org/api",
          browserURL: "https://goerli.basescan.org/",
        },
      },
    ],
  },

  defaultNetwork: "hardhat",
  contractSizer: {
    alphaSort: true,
    disambiguatePaths: false,
    runOnCompile: true,
    strict: true,
    only: [],
  },
};
