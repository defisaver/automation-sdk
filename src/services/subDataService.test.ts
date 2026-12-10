import { expect } from 'chai';
import { getAssetInfo } from '@defisaver/tokens';
import * as web3Utils from 'web3-utils';
import { MAXUINT } from '@defisaver/tokens';

import { ChainId, CloseStrategyType, RatioState } from '../types/enums';
import type { EthereumAddress, SubData } from '../types';

import '../configuration';
import * as subDataService from './subDataService';

describe('Feature: subDataService.ts', () => {

  describe('When testing subDataService.makerRepayFromSavingsSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [vaultId: number, targetRatioPercentage: number, chainId: ChainId, daiAddr?: EthereumAddress, mcdCdpManagerAddr?: EthereumAddress]]> = [
        [
          [
            '0x000000000000000000000000000000000000000000000000000000000000007b', '0x00000000000000000000000000000000000000000000000010a741a462780000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
          ],
          [123, 120, ChainId.Ethereum, web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address), web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e')]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.makerRepayFromSavingsSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ vaultId: number, daiAddr: string, mcdManagerAddr: string, targetRatio: number }, SubData]> = [
        [
          {
            vaultId: 123,
            daiAddr: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            mcdManagerAddr: web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            targetRatio: 120,
          },
          [
            '0x000000000000000000000000000000000000000000000000000000000000007b', '0x00000000000000000000000000000000000000000000000010a741a462780000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.makerRepayFromSavingsSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.liquityRepayFromSavingsSubData', () => {
    describe('decode()', () => {
      const examples: Array<[{ targetRatio: number }, SubData]> = [
        [
          { targetRatio: 120 },
          [
            '0x0000000000000000000000000000000000000000000000000000000000000000', '0x00000000000000000000000000000000000000000000000010a741a462780000',
            '0x0000000000000000000000000000000000000000000000000000000000000000', '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.liquityRepayFromSavingsSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.makerCloseSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [vaultId: number, closeToAssetAddr: EthereumAddress, chainId: ChainId, daiAddr?: EthereumAddress, mcdCdpManagerAddr?: EthereumAddress]]> = [
        [
          [
            '0x0000000000000000000000000000000000000000000000000000000000000141', '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
          ],
          [321, web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address), ChainId.Ethereum, web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address), web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e')]
        ],
        [
          [
            '0x00000000000000000000000000000000000000000000000000000000000001a4', '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000002439d218133afab8f2b819b1066c7e434ad94e9e',
          ],
          [420, web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address), ChainId.Ethereum, web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address), web3Utils.toChecksumAddress('0x2439d218133AFaB8F2B819B1066c7E434Ad94E9e')]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.makerCloseSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ vaultId: number, closeToAssetAddr: EthereumAddress }, SubData]> = [
        [
          {
            vaultId: 321,
            closeToAssetAddr: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
          },
          [
            '0x0000000000000000000000000000000000000000000000000000000000000141', '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
          ],
        ],
        [
          {
            vaultId: 420,
            closeToAssetAddr: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
          },
          [
            '0x00000000000000000000000000000000000000000000000000000000000001a4', '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000002439d218133afab8f2b819b1066c7e434ad94e9e',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.makerCloseSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.legacyMakerLeverageManagementSubData', () => {
    describe('decode()', () => {
      const examples: Array<[{ vaultId: number, targetRatio: number }, SubData]> = [
        [
          { vaultId: 321, targetRatio: 200 },
          [
            '0x0000000000000000000000000000000000000000000000000000000000000141', '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000000000000000000000000000000000000000000000', '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.legacyMakerLeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.makerLeverageManagementSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [vaultId: number, targetRatio: number, daiAddr?: EthereumAddress]]> = [
        [
          [
            '0x00000000000000000000000000000000000000000000000000000000000000de', '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
          ],
          [222, 180], // Uses default DAI address
        ],
        [
          [
            '0x000000000000000000000000000000000000000000000000000000000000014d', '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
          ],
          [333, 200, web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address)], // Custom address
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.makerLeverageManagementSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ vaultId: number, targetRatio: number, daiAddr: string }, SubData]> = [
        [
          {
            vaultId: 222,
            targetRatio: 180,
            daiAddr: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
          },
          [
            '0x00000000000000000000000000000000000000000000000000000000000000de', '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
          ],
        ],
        [
          {
            vaultId: 333,
            targetRatio: 200,
            daiAddr: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
          },
          [
            '0x000000000000000000000000000000000000000000000000000000000000014d', '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.makerLeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.legacyLiquityLeverageManagementSubData', () => {
    describe('decode()', () => {
      const examples: Array<[{ targetRatio: number }, SubData]> = [
        [
          { targetRatio: 200 },
          [
            '0x0000000000000000000000000000000000000000000000000000000000000000', '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000000000000000000000000000000000000000000000', '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.legacyLiquityLeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.liquityCloseSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [closeToAssetAddr: EthereumAddress, chainId: ChainId, collAddr?: EthereumAddress, debtAddr?: EthereumAddress]]> = [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
          ],
          [web3Utils.toChecksumAddress(getAssetInfo('LUSD', ChainId.Ethereum).address), ChainId.Ethereum, web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address), web3Utils.toChecksumAddress(getAssetInfo('LUSD', ChainId.Ethereum).address)]
        ],
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
          ],
          [web3Utils.toChecksumAddress(getAssetInfo('LUSD', ChainId.Ethereum).address), ChainId.Ethereum]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.liquityCloseSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ closeToAssetAddr: EthereumAddress, debtAddr: string }, SubData]> = [
        [
          {
            closeToAssetAddr: web3Utils.toChecksumAddress(getAssetInfo('LUSD', ChainId.Ethereum).address),
            debtAddr: web3Utils.toChecksumAddress(getAssetInfo('LUSD', ChainId.Ethereum).address),
          },
          [
            '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
          ],
        ],
        [
          {
            closeToAssetAddr: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            debtAddr: web3Utils.toChecksumAddress(getAssetInfo('LUSD', ChainId.Ethereum).address),
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.liquityCloseSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.legacyAaveV2LeverageManagementSubData', () => {
    describe('decode()', () => {
      const examples: Array<[{ targetRatio: number }, SubData]> = [
        [
          { targetRatio: 200 },
          ['0x0000000000000000000000000000000000000000000000000000000000000000', '0x0000000000000000000000000000000000000000000000001bc16d674ec80000'],
        ],
        [
          { targetRatio: 123 },
          ['0x0000000000000000000000000000000000000000000000000000000000000000', '0x0000000000000000000000000000000000000000000000001111d67bb1bb0000'],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.legacyAaveV2LeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.legacyAaveV3LeverageManagementSubData', () => {
    describe('decode()', () => {
      const examples: Array<[{ targetRatio: number }, SubData]> = [
        [
          { targetRatio: 200 },
          ['0x0000000000000000000000000000000000000000000000001bc16d674ec80000'],
        ],
        [
          { targetRatio: 123 },
          ['0x0000000000000000000000000000000000000000000000001111d67bb1bb0000'],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.legacyAaveV3LeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.aaveV3QuotePriceSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, nullAddress?: EthereumAddress]]> = [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000000000000000000000000000000000000000000004',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            4,
          ]
        ],
        [
          [
            '0x0000000000000000000000005979d7b546e38e414f7e9822514be443a4800529', '0x0000000000000000000000000000000000000000000000000000000000000006',
            '0x000000000000000000000000af88d065e77c8cc2239327c5edb3a432268e5831', '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('wstETH', ChainId.Arbitrum).address),
            6,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Arbitrum).address),
            2,
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.aaveV3QuotePriceSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number }, SubData]> = [
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            collAssetId: 2,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            debtAssetId: 4,
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000000000000000000000000000000000000000000004',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('wstETH', ChainId.Arbitrum).address),
            collAssetId: 6,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Arbitrum).address),
            debtAssetId: 2,
          },
          [
            '0x0000000000000000000000005979d7b546e38e414f7e9822514be443a4800529', '0x0000000000000000000000000000000000000000000000000000000000000006',
            '0x000000000000000000000000af88d065e77c8cc2239327c5edb3a432268e5831', '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV3QuotePriceSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.aaveV3CollateralSwitchSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [fromAsset: EthereumAddress, fromAssetId: number, toAsset: EthereumAddress, toAssetId: number, marketAddr: EthereumAddress, amountToSwitch: string, useOnBehalf?: boolean]]> = [
        // WETH -> USDC
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000008ac7230489e80000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            '10000000000000000000', // 10 WETH
            false,
          ]
        ],
        // USDC -> WETH (MaxUint256)
        [
          [
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            MAXUINT, // MaxUint256
          ]
        ],
        // WETH -> WBTC
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000004563918244f40000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            '5000000000000000000', // 5 WETH
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV3CollateralSwitchSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ fromAsset: EthereumAddress, fromAssetId: number, toAsset: EthereumAddress, toAssetId: number, marketAddr: EthereumAddress, amountToSwitch: string }, SubData]> = [
        // WETH -> USDC
        [
          {
            fromAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            fromAssetId: 0,
            toAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            toAssetId: 1,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            amountToSwitch: '10000000000000000000',
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000008ac7230489e80000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
        // USDC -> WETH (MaxUint256)
        [
          {
            fromAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            fromAssetId: 1,
            toAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            toAssetId: 0,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            amountToSwitch: MAXUINT,
          },
          [
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
        // WETH -> WBTC
        [
          {
            fromAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            fromAssetId: 0,
            toAsset: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            toAssetId: 2,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            amountToSwitch: '5000000000000000000',
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000004563918244f40000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV3CollateralSwitchSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.aaveV3DebtSwitchSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [fromAsset: EthereumAddress, fromAssetId: number, toAsset: EthereumAddress, toAssetId: number, marketAddr: EthereumAddress, amountToSwitch: string, user: EthereumAddress]]> = [
        // USDC -> DAI
        [
          [
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000003',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000008ac7230489e80000',
            '0x000000000000000000000000dd6ecd6c9b9f7e29e0f14bb9d5f0d0a3c6cb6c6a',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            3,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            '10000000000000000000', // 10 tokens
            web3Utils.toChecksumAddress('0xDd6ecD6c9b9F7e29E0f14bb9D5F0D0A3C6cB6c6A'),
          ]
        ],
        // DAI -> USDC (MaxUint256)
        [
          [
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000003',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
            '0x000000000000000000000000dd6ecd6c9b9f7e29e0f14bb9d5f0d0a3c6cb6c6a',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            3,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            MAXUINT, // MaxUint256
            web3Utils.toChecksumAddress('0xDd6ecD6c9b9F7e29E0f14bb9D5F0D0A3C6cB6c6A'),
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV3DebtSwitchSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ fromAsset: EthereumAddress, fromAssetId: number, toAsset: EthereumAddress, toAssetId: number, marketAddr: EthereumAddress, amountToSwitch: string, user: EthereumAddress }, SubData]> = [
        // USDC -> DAI
        [
          {
            fromAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            fromAssetId: 1,
            toAsset: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            toAssetId: 3,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            amountToSwitch: '10000000000000000000',
            user: web3Utils.toChecksumAddress('0xDd6ecD6c9b9F7e29E0f14bb9D5F0D0A3C6cB6c6A'),
          },
          [
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000003',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000008ac7230489e80000',
            '0x000000000000000000000000dd6ecd6c9b9f7e29e0f14bb9d5f0d0a3c6cb6c6a',
          ],
        ],
        // DAI -> USDC (MaxUint256)
        [
          {
            fromAsset: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            fromAssetId: 3,
            toAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            toAssetId: 1,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            amountToSwitch: MAXUINT,
            user: web3Utils.toChecksumAddress('0xDd6ecD6c9b9F7e29E0f14bb9D5F0D0A3C6cB6c6A'),
          },
          [
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000003',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
            '0x000000000000000000000000dd6ecd6c9b9f7e29e0f14bb9d5f0d0a3c6cb6c6a',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV3DebtSwitchSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.aaveV3GenericFLCollateralSwitchSubData', () => {
    const fromAsset = web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address);
    const toAsset = web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address);
    const marketAddr = web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39');
    const user = web3Utils.toChecksumAddress('0x1234567890abcdef1234567890abcdef12345678');
    const examples = [
      ['10000000000000000000', '0x0000000000000000000000000000000000000000000000008ac7230489e80000'],
      [MAXUINT, '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff'],
    ];

    examples.forEach(([amountToSwitch, encodedAmount]) => {
      const subData: SubData = [
        '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
        '0x0000000000000000000000000000000000000000000000000000000000000100',
        '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
        '0x000000000000000000000000000000000000000000000000000000000000ffff',
        '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
        encodedAmount,
        '0x0000000000000000000000001234567890abcdef1234567890abcdef12345678',
      ];

      it(`encode() preserves uint16 asset IDs and user when switching ${amountToSwitch}`, () => {
        expect(subDataService.aaveV3GenericFLCollateralSwitchSubData.encode(
          fromAsset, 256, toAsset, 65535, marketAddr, amountToSwitch, user,
        )).to.eql(subData);
      });

      it(`decode() preserves uint16 asset IDs and user when switching ${amountToSwitch}`, () => {
        expect(subDataService.aaveV3GenericFLCollateralSwitchSubData.decode(subData)).to.eql({
          fromAsset,
          fromAssetId: 256,
          toAsset,
          toAssetId: 65535,
          marketAddr,
          amountToSwitch,
          user,
        });
      });
    });
  });

  describe('When testing subDataService.sparkCollateralSwitchSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [fromAsset: EthereumAddress, fromAssetId: number, toAsset: EthereumAddress, toAssetId: number, marketAddr: EthereumAddress, amountToSwitch: string, useOnBehalf?: boolean]]> = [
        // WETH -> cbBTC
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf',
            '0x0000000000000000000000000000000000000000000000000000000000000007',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000000000000000000000000000008ac7230489e80000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            7,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            '10000000000000000000', // 10 WETH
            false,
          ]
        ],
        // cbBTC -> WETH (MaxUint256)
        [
          [
            '0x000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf',
            '0x0000000000000000000000000000000000000000000000000000000000000007',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            7,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            MAXUINT,
          ]
        ],
        // WETH -> cbBTC (5 WETH)
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf',
            '0x0000000000000000000000000000000000000000000000000000000000000007',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000000000000000000000000000004563918244f40000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            7,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            '5000000000000000000', // 5 WETH
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkCollateralSwitchSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ fromAsset: EthereumAddress, fromAssetId: number, toAsset: EthereumAddress, toAssetId: number, marketAddr: EthereumAddress, amountToSwitch: string }, SubData]> = [
        // WETH -> cbBTC
        [
          {
            fromAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            fromAssetId: 0,
            toAsset: web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            toAssetId: 7,
            marketAddr: web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            amountToSwitch: '10000000000000000000',
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf',
            '0x0000000000000000000000000000000000000000000000000000000000000007',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000000000000000000000000000008ac7230489e80000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
        // cbBTC -> WETH (MaxUint256)
        [
          {
            fromAsset: web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            fromAssetId: 7,
            toAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            toAssetId: 0,
            marketAddr: web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            amountToSwitch: MAXUINT,
          },
          [
            '0x000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf',
            '0x0000000000000000000000000000000000000000000000000000000000000007',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkCollateralSwitchSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.sparkGenericFLCollateralSwitchSubData', () => {
    describe('encode()', () => {
      const examples: Array<[
        SubData,
        [
          fromAsset: EthereumAddress,
          fromAssetId: number,
          toAsset: EthereumAddress,
          toAssetId: number,
          marketAddr: EthereumAddress,
          amountToSwitch: string,
          user: EthereumAddress,
        ]
      ]> = [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf',
            '0x0000000000000000000000000000000000000000000000000000000000000007',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000000000000000000000000000008ac7230489e80000',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            7,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            '10000000000000000000',
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkGenericFLCollateralSwitchSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[
        {
          fromAsset: EthereumAddress,
          fromAssetId: number,
          toAsset: EthereumAddress,
          toAssetId: number,
          marketAddr: EthereumAddress,
          amountToSwitch: string,
          user: EthereumAddress,
        },
        SubData,
      ]> = [
        [
          {
            fromAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            fromAssetId: 0,
            toAsset: web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            toAssetId: 7,
            marketAddr: web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            amountToSwitch: '10000000000000000000',
            user: web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf',
            '0x0000000000000000000000000000000000000000000000000000000000000007',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000000000000000000000000000008ac7230489e80000',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkGenericFLCollateralSwitchSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.compoundV2LeverageManagementSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [targetRatio: number, ratioState: RatioState]]> = [
        [
          [
            '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
          ],
          [180, RatioState.UNDER],
        ],
        [
          [
            '0x00000000000000000000000000000000000000000000000016345785d8a00000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
          ],
          [160, RatioState.OVER],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.compoundV2LeverageManagementSubData.encode(...actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.legacyCompoundV2LeverageManagementSubData', () => {
    describe('decode()', () => {
      const examples: Array<[{ targetRatio: number }, SubData]> = [
        [
          { targetRatio: 200 },
          ['0x0000000000000000000000000000000000000000000000001bc16d674ec80000'],
        ],
        [
          { targetRatio: 123 },
          ['0x0000000000000000000000000000000000000000000000001111d67bb1bb0000'],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.legacyCompoundV2LeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.morphoAaveV2LeverageManagementSubData', () => {
    describe('decode()', () => {
      const examples: Array<[{ targetRatio: number }, SubData]> = [
        [
          { targetRatio: 200 },
          ['0x0000000000000000000000000000000000000000000000000000000000000000', '0x0000000000000000000000000000000000000000000000001bc16d674ec80000'],
        ],
        [
          { targetRatio: 123 },
          ['0x0000000000000000000000000000000000000000000000000000000000000000', '0x0000000000000000000000000000000000000000000000001111d67bb1bb0000'],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.morphoAaveV2LeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.cBondsRebondSubData', () => {
    describe('decode()', () => {
      const examples: Array<[{ bondId: string }, SubData]> = [
        [
          { bondId: '200' },
          ['0x0000000000000000000000000000000000000000000000000000000000000000', '0x00000000000000000000000000000000000000000000000000000000000000c8'],
        ],
        [
          { bondId: '41241' },
          ['0x0000000000000000000000000000000000000000000000000000000000000000', '0x000000000000000000000000000000000000000000000000000000000000a119'],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.cBondsRebondSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.liquityPaybackUsingChickenBondSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [sourceId: string, sourceType: number, chainId?: ChainId]]> = [
        [
          [
            '0x0000000000000000000000000000000000000000000000000000000000001076', '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0', '0x000000000000000000000000b9d7dddca9a4ac480991865efef82e01273f79c3',
          ],
          ['4214', 0, ChainId.Ethereum]
        ],
        [
          [
            '0x00000000000000000000000000000000000000000000000000000000000002b8', '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0', '0x000000000000000000000000b9d7dddca9a4ac480991865efef82e01273f79c3',
          ],
          ['696', 1]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.liquityPaybackUsingChickenBondSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ sourceId: string, sourceType: string }, SubData]> = [
        [
          { sourceId: '4214', sourceType: '0' },
          [
            '0x0000000000000000000000000000000000000000000000000000000000001076', '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0', '0x000000000000000000000000b9d7dddca9a4ac480991865efef82e01273f79c3',
          ],
        ],
        [
          { sourceId: '696', sourceType: '1' },
          [
            '0x00000000000000000000000000000000000000000000000000000000000002b8', '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0', '0x000000000000000000000000b9d7dddca9a4ac480991865efef82e01273f79c3',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.liquityPaybackUsingChickenBondSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.exchangeDcaSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [fromToken: EthereumAddress, toToken: EthereumAddress, amount: string, interval: number]]> = [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000853', '0x0000000000000000000000000000000000000000000000000000000000231860'
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            '2131',
            2300000,
          ]
        ],
        [
          [
            '0x0000000000000000000000002f2a2543b76a4166549f7aab2e75bef0aefc5b0f', '0x000000000000000000000000f97f4df75117a78c1a5a0dbb814af92458539fb4',
            '0x00000000000000000000000000000000000000000000000000000000003eddd7', '0x0000000000000000000000000000000000000000000000000000000008f57500'
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Arbitrum).address),
            web3Utils.toChecksumAddress(getAssetInfo('LINK', ChainId.Arbitrum).address),
            '4120023',
            150304000,
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.exchangeDcaSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ fromToken: EthereumAddress, toToken: EthereumAddress, amount: string, interval: string }, [SubData, ChainId]]> = [
        [
          {
            fromToken: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            toToken: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            amount: '0.000000000000002131',
            interval: '2300000',
          },
          [
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
              '0x0000000000000000000000000000000000000000000000000000000000000853', '0x0000000000000000000000000000000000000000000000000000000000231860'
            ],
            ChainId.Ethereum
          ],
        ],
        [
          {
            fromToken: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Arbitrum).address),
            toToken: web3Utils.toChecksumAddress(getAssetInfo('LINK', ChainId.Arbitrum).address),
            amount: '0.04120023',
            interval: '150304000',
          },
          [
            [
              '0x0000000000000000000000002f2a2543b76a4166549f7aab2e75bef0aefc5b0f', '0x000000000000000000000000f97f4df75117a78c1a5a0dbb814af92458539fb4',
              '0x00000000000000000000000000000000000000000000000000000000003eddd7', '0x0000000000000000000000000000000000000000000000000000000008f57500'
            ],
           ChainId.Arbitrum
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.exchangeDcaSubData.decode(...actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.legacyExchangeLimitOrderSubData', () => {
    describe('decode()', () => {
      const examples: Array<[{ fromToken: EthereumAddress, toToken: EthereumAddress, amount: string }, [SubData, ChainId]]> = [
        [
          {
            fromToken: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            toToken: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            amount: '0.000000000000002131',
          },
          [
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
              '0x0000000000000000000000000000000000000000000000000000000000000853', '0x0000000000000000000000000000000000000000000000000000000000231860'
            ],
            ChainId.Ethereum
          ],
        ],
        [
          {
            fromToken: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Arbitrum).address),
            toToken: web3Utils.toChecksumAddress(getAssetInfo('LINK', ChainId.Arbitrum).address),
            amount: '0.04120023',
          },
          [
            [
              '0x0000000000000000000000002f2a2543b76a4166549f7aab2e75bef0aefc5b0f', '0x000000000000000000000000f97f4df75117a78c1a5a0dbb814af92458539fb4',
              '0x00000000000000000000000000000000000000000000000000000000003eddd7', '0x0000000000000000000000000000000000000000000000000000000008f57500'
            ],
            ChainId.Arbitrum
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.legacyExchangeLimitOrderSubData.decode(...actual)).to.eql(expected);
        });
      });
    });
  });


  describe('When testing subDataService.sparkLeverageManagementSubData', () => {
    describe('encode()', () => {
      const examples: Array<[
        SubData,
        [targetRatio: number, ratioState: RatioState]
      ]> = [
        [
          [
            '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [180, RatioState.UNDER],
        ],
        [
          [
            '0x00000000000000000000000000000000000000000000000016345785d8a00000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [160, RatioState.OVER],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkLeverageManagementSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ targetRatio: number, ratioState: string }, SubData]> = [
        [
          { targetRatio: 180, ratioState: '1' },
          [
            '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
        [
          { targetRatio: 160, ratioState: '0' },
          [
            '0x00000000000000000000000000000000000000000000000016345785d8a00000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkLeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.legacySparkLeverageManagementSubData', () => {
    describe('decode()', () => {
      const examples: Array<[{ targetRatio: number }, SubData]> = [
        [
          { targetRatio: 180 },
          ['0x00000000000000000000000000000000000000000000000018fae27693b40000'],
        ],
        [
          { targetRatio: 160 },
          ['0x00000000000000000000000000000000000000000000000016345785d8a00000'],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.legacySparkLeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.sparkLiquidationProtectionSubData', () => {
    describe('encode()', () => {
      const examples: Array<[
        SubData,
        [targetRatio: number, ratioState: RatioState]
      ]> = [
        [
          [
            '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [180, RatioState.UNDER],
        ],
        [
          [
            '0x00000000000000000000000000000000000000000000000016345785d8a00000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [160, RatioState.OVER],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkLiquidationProtectionSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ targetRatio: number, ratioState: string }, SubData]> = [
        [
          { targetRatio: 180, ratioState: '1' },
          [
            '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
        [
          { targetRatio: 160, ratioState: '0' },
          [
            '0x00000000000000000000000000000000000000000000000016345785d8a00000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkLiquidationProtectionSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.liquityDsrPaybackSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [targetRatio: number]]> = [
        [
          [
            '0x0000000000000000000000000000000000000000000000000000000000000001', '0x0000000000000000000000000000000000000000000000001111d67bb1bb0000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
          ],
          [123]
        ],
        [
          [
            '0x0000000000000000000000000000000000000000000000000000000000000001', '0x0000000000000000000000000000000000000000000000003a4965bf58a40000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
          ],
          [420]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.liquityDsrPaybackSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ targetRatio: number }, SubData]> = [
        [
          {
            targetRatio: 123,
          },
          [
            '0x0000000000000000000000000000000000000000000000000000000000000001', '0x0000000000000000000000000000000000000000000000001111d67bb1bb0000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
          ],
        ],
        [
          {
            targetRatio: 420,
          },
          [
            '0x0000000000000000000000000000000000000000000000000000000000000001', '0x0000000000000000000000000000000000000000000000003a4965bf58a40000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.liquityDsrPaybackSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.liquityDsrSupplySubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [targetRatio: number]]> = [
        [
          [
            '0x0000000000000000000000000000000000000000000000000000000000000001', '0x0000000000000000000000000000000000000000000000002c68af0bb1400000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
          ],
          [320]
        ],
        [
          [
            '0x0000000000000000000000000000000000000000000000000000000000000001', '0x0000000000000000000000000000000000000000000000001eab7f4a799d0000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
          ],
          [221]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.liquityDsrSupplySubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ targetRatio: number }, SubData]> = [
        [
          {
            targetRatio: 320,
          },
          [
            '0x0000000000000000000000000000000000000000000000000000000000000001', '0x0000000000000000000000000000000000000000000000002c68af0bb1400000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
          ],
        ],
        [
          {
            targetRatio: 221,
          },
          [
            '0x0000000000000000000000000000000000000000000000000000000000000001', '0x0000000000000000000000000000000000000000000000001eab7f4a799d0000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.liquityDsrSupplySubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.liquityDebtInFrontRepaySubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [targetRatioIncrease: number]]> = [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
            '0x000000000000000000000000000000000000000000000000016345785d8a0000', '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [10]
        ],
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
            '0x000000000000000000000000000000000000000000000000063eb89da4ed0000', '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [45]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.liquityDebtInFrontRepaySubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ targetRatioIncrease: number }, SubData]> = [
        [
          {
            targetRatioIncrease: 10,
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
            '0x000000000000000000000000000000000000000000000000016345785d8a0000', '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
        ],
        [
          {
            targetRatioIncrease: 45,
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
            '0x000000000000000000000000000000000000000000000000063eb89da4ed0000', '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
       ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.liquityDebtInFrontRepaySubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.crvUSDLeverageManagementSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [controller: EthereumAddress, ratioState: RatioState, targetRatio: number, collToken: EthereumAddress, crvUSD: EthereumAddress]]> = [
        [
          [
            '0x000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d4219635',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000000000000000000000000000010a741a462780000',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x000000000000000000000000f939e0a03fb07f59a73314e73794be0e57ac1b4e',
          ],
          ['0xa920de414ea4ab66b97da1bfe9e6eca7d4219635', RatioState.UNDER, 120, '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', '0xf939E0A03FB07F59A73314E73794Be0E57ac1b4E'],
        ],
        [
          [
            '0x000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d4219635',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x000000000000000000000000f939e0a03fb07f59a73314e73794be0e57ac1b4e',
          ],
          ['0xa920de414ea4ab66b97da1bfe9e6eca7d4219635', RatioState.OVER, 180, '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', '0xf939E0A03FB07F59A73314E73794Be0E57ac1b4E']
        ],
      ];
      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.crvUSDLeverageManagementSubData.encode(...actual)).to.eql(expected);
        });
      });
    });
    describe('decode()', () => {
      const examples: Array<[{
        controller: EthereumAddress,
        targetRatio: number,
      }, SubData]> = [
        [
          {
            controller: '0xA920De414eA4Ab66b97dA1bFE9e6EcA7d4219635',
            targetRatio: 120,
          },
          ['0x000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d4219635', '0x0000000000000000000000000000000000000000000000000000000000000001', '0x00000000000000000000000000000000000000000000000010a741a462780000', '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x000000000000000000000000f939e0a03fb07f59a73314e73794be0e57ac1b4e',],
        ],
        [
          {
            controller: '0xA920De414eA4Ab66b97dA1bFE9e6EcA7d4219635',
            targetRatio: 180,
          },
          ['0x000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d4219635', '0x0000000000000000000000000000000000000000000000000000000000000000', '0x00000000000000000000000000000000000000000000000018fae27693b40000', '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x000000000000000000000000f939e0a03fb07f59a73314e73794be0e57ac1b4e',],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.crvUSDLeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.crvUSDPaybackSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [controller: EthereumAddress, addressToPullTokensFrom: EthereumAddress, positionOwner: EthereumAddress, paybackAmount: string, crvUSDAddr: EthereumAddress]]> = [
        [
          [
            '0x000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d4219635',
            '0x000000000000000000000000dc0ad7a48088f1aa55d26f8b36f7c1e827ddd280',
            '0x000000000000000000000000dc0ad7a48088f1aa55d26f8b36f7c1e827ddd280',
            '0x00000000000000000000000000000000000000000000043c33c1937564800000',
            '0x000000000000000000000000f939e0a03fb07f59a73314e73794be0e57ac1b4e',
          ],
          ['0xa920de414ea4ab66b97da1bfe9e6eca7d4219635', '0xDc0Ad7a48088f1AA55d26f8b36F7C1E827DdD280', '0xDc0Ad7a48088f1AA55d26f8b36F7C1E827DdD280', '20000', '0xf939E0A03FB07F59A73314E73794Be0E57ac1b4E'],
        ]
      ];
      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.crvUSDPaybackSubData.encode(...actual)).to.eql(expected);
        });
      });
    });
    describe('decode()', () => {
      const examples: Array<[{
        controller: EthereumAddress,
        addressToPullTokensFrom: EthereumAddress,
        positionOwner: EthereumAddress,
        paybackAmount: string,
      }, SubData]> = [
        [
          {
            controller: '0xA920De414eA4Ab66b97dA1bFE9e6EcA7d4219635',
            addressToPullTokensFrom: '0xDc0Ad7a48088f1AA55d26f8b36F7C1E827DdD280',
            positionOwner: '0xDc0Ad7a48088f1AA55d26f8b36F7C1E827DdD280',
            paybackAmount: '20000'
          },
          [
            '0x000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d4219635',
            '0x000000000000000000000000dc0ad7a48088f1aa55d26f8b36f7c1e827ddd280',
            '0x000000000000000000000000dc0ad7a48088f1aa55d26f8b36f7c1e827ddd280',
            '0x00000000000000000000000000000000000000000000043c33c1937564800000',
            '0x000000000000000000000000f939e0a03fb07f59a73314e73794be0e57ac1b4e',
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.crvUSDPaybackSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.morphoBlueLeverageManagementSubData', () => {
    describe('encode()', () => {
      const examples: Array<[
        SubData,
        [loanToken: EthereumAddress, collToken: EthereumAddress, oracle: EthereumAddress, irm: EthereumAddress, lltv: string, ratioState: RatioState, targetRatio: number, user: EthereumAddress, isEOA: boolean],
      ]> = [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
            '0x0000000000000000000000002a01eb9496094da03c4e364def50f5ad1280ad72',
            '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
            '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000000000000000000000000000010a741a462780000',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'), web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'), web3Utils.toChecksumAddress('0x2a01eb9496094da03c4e364def50f5ad1280ad72'), web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'), '945000000000000000', RatioState.UNDER, 120, web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'), false]
        ],
        [
          [
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
            '0x00000000000000000000000048f7e36eb6b826b2df4b2e630b62cd25e89e40e2',
            '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
            '0x0000000000000000000000000000000000000000000000000bef55718ad60000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000000043d218133afab8f2b829b106633e434ad94e2c',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'), web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'), web3Utils.toChecksumAddress('0x48F7E36EB6B826B2dF4B2E630B62Cd25e89E40e2'), web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'), '860000000000000000', RatioState.OVER, 200, web3Utils.toChecksumAddress('0x0043d218133AFaB8F2B829B106633E434Ad94E2c'), false]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.morphoBlueLeverageManagementSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ collToken: EthereumAddress, loanToken: EthereumAddress, oracle: EthereumAddress, irm: EthereumAddress, lltv: string, targetRatio: number, user: EthereumAddress }, SubData]> = [
        [
          {
            'collToken': '0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0',
            'irm': '0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC',
            'lltv': '945000000000000000',
            'loanToken': '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
            'oracle': '0x2a01EB9496094dA03c4E364Def50f5aD1280AD72',
            'targetRatio': 120,
            'user': '0x1031d218133AFaB8C2B819B1366c7e434Ad91e9c',
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
            '0x0000000000000000000000002a01eb9496094da03c4e364def50f5ad1280ad72',
            '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
            '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000000000000000000000000000010a741a462780000',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
          ],
        ],
        [
          {
            'collToken': '0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0',
            'irm': '0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC',
            'lltv': '860000000000000000',
            'loanToken': '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
            'oracle': '0x48F7E36EB6B826B2dF4B2E630B62Cd25e89E40e2',
            'targetRatio': 200,
            'user': '0x0043d218133aFaB8F2b829B106633E434aD94e2C',
          },
          [
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
            '0x00000000000000000000000048f7e36eb6b826b2df4b2e630b62cd25e89e40e2',
            '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
            '0x0000000000000000000000000000000000000000000000000bef55718ad60000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000000043d218133afab8f2b829b106633e434ad94e2c',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.morphoBlueLeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.morphoBlueCloseOnPriceSubData', () => {
    describe('encode()', () => {
      const examples: Array<[
        SubData,
        [loanToken: EthereumAddress, collToken: EthereumAddress, oracle: EthereumAddress, irm: EthereumAddress, lltv: string, user: EthereumAddress, closeType: CloseStrategyType],
      ]> = [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
            '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
            '0x0000000000000000000000000000000000000000000000000000000000000006',
          ],
          [web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'), web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'), web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'), web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'), '945000000000000000', web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'), CloseStrategyType.TAKE_PROFIT_AND_STOP_LOSS_IN_DEBT]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.morphoBlueCloseOnPriceSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ loanToken: EthereumAddress, collToken: EthereumAddress, oracle: EthereumAddress, irm: EthereumAddress, lltv: string, user: EthereumAddress, closeType: CloseStrategyType }, SubData]> = [
        [
          {
            loanToken: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
            collToken: '0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0',
            oracle: '0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC',
            irm: '0x0000000000000000000000000000000000000000',
            lltv: '945000000000000000',
            user: '0x1031d218133AFaB8C2B819B1366c7e434Ad91e9c',
            closeType: CloseStrategyType.TAKE_PROFIT_AND_STOP_LOSS_IN_DEBT,
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
            '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
            '0x0000000000000000000000000000000000000000000000000000000000000006',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.morphoBlueCloseOnPriceSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.morphoBlueLeverageManagementOnPriceSubData', () => {
    describe('encode()', () => {
      const examples: Array<[
        SubData,
        [loanToken: EthereumAddress, collToken: EthereumAddress, oracle: EthereumAddress, irm: EthereumAddress, lltv: string, targetRatio: number, user: EthereumAddress],
      ]> = [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
            '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
          ],
          [
            web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
            web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'),
            web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            '945000000000000000',
            200,
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
          ],
        ],
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
            '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
            '0x00000000000000000000000000000000000000000000000016345785d8a00000',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
          ],
          [
            web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
            web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'),
            web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            '945000000000000000',
            160,
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.morphoBlueLeverageManagementOnPriceSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[
        { loanToken: EthereumAddress, collToken: EthereumAddress, oracle: EthereumAddress, irm: EthereumAddress, lltv: string, targetRatio: number, user: EthereumAddress },
        SubData,
      ]> = [
        [
          {
            loanToken: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
            collToken: '0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0',
            oracle: '0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC',
            irm: '0x0000000000000000000000000000000000000000',
            lltv: '945000000000000000',
            targetRatio: 200,
            user: '0x1031d218133AFaB8C2B819B1366c7e434Ad91e9c',
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
            '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
          ],
        ],
        [
          {
            loanToken: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
            collToken: '0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0',
            oracle: '0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC',
            irm: '0x0000000000000000000000000000000000000000',
            lltv: '945000000000000000',
            targetRatio: 160,
            user: '0x1031d218133AFaB8C2B819B1366c7e434Ad91e9c',
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
            '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
            '0x00000000000000000000000000000000000000000000000016345785d8a00000',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.morphoBlueLeverageManagementOnPriceSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.aaveV3LeverageManagementOnPriceSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, marketAddr: EthereumAddress, targetRatio: number]]> = [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000004',
            '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            4,
            web3Utils.toChecksumAddress('0x2f39d218133afab8f2b819b1066c7e434ad94e9e'),
            200,
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.aaveV3LeverageManagementOnPriceSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, marketAddr: EthereumAddress, targetRatio: number}, SubData]> = [
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            collAssetId: 0,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            debtAssetId: 4,
            marketAddr: web3Utils.toChecksumAddress('0x2f39d218133afab8f2b819b1066c7e434ad94e9e'),
            targetRatio: 200,
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000004',
            '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV3LeverageManagementOnPriceSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.compoundV3LeverageManagementOnPriceSubData', () => {
    describe('encode()', () => {
      const examples: Array<[string[], [market: EthereumAddress, collToken: EthereumAddress, baseToken: EthereumAddress, targetRatio: number, ratioState: RatioState, user: EthereumAddress]]> = [
        [
          [
            '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c'
          ],
          [
            web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            200,
            RatioState.UNDER,
            web3Utils.toChecksumAddress('0x1031d218133afab8c2b819b1366c7e434ad91e9c')
          ]
        ],
        [
          [
            '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000001a5e27eef13e0000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000043d218133afab8f2b829b106633e434ad94e2c'
          ],
          [
            web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            190,
            RatioState.OVER,
            web3Utils.toChecksumAddress('0x0043d218133afab8f2b829b106633e434ad94e2c')
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.compoundV3LeverageManagementOnPriceSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ market: EthereumAddress, collToken: EthereumAddress, baseToken: EthereumAddress, targetRatio: number, ratioState: RatioState, owner: EthereumAddress }, string[]]> = [
        [
          {
            market: web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            collToken: web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            baseToken: web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            targetRatio: 200,
            ratioState: RatioState.UNDER,
            owner: web3Utils.toChecksumAddress('0x1031d218133afab8c2b819b1366c7e434ad91e9c')
          },
          [
            '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c'
          ]
        ],
        [
          {
            market: web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            collToken: web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            baseToken: web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            targetRatio: 190,
            ratioState: RatioState.OVER,
            owner: web3Utils.toChecksumAddress('0x0043d218133afab8f2b829b106633e434ad94e2c')
          },
          [
            '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000001a5e27eef13e0000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000000043d218133afab8f2b829b106633e434ad94e2c'
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.compoundV3LeverageManagementOnPriceSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.compoundV3CloseSubData', () => {
    describe('encode()', () => {
      const examples: Array<[string[], [market: EthereumAddress, collToken: EthereumAddress, baseToken: EthereumAddress, closeType: CloseStrategyType, user: EthereumAddress]]> = [
        [
          [
            '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000006',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
          ],
          [
            web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            CloseStrategyType.TAKE_PROFIT_AND_STOP_LOSS_IN_DEBT,
            web3Utils.toChecksumAddress('0x1031d218133afab8c2b819b1366c7e434ad91e9c'),
          ]
        ],
        [
          [
            '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
          ],
          [
            web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            CloseStrategyType.TAKE_PROFIT_IN_COLLATERAL,
            web3Utils.toChecksumAddress('0x1031d218133afab8c2b819b1366c7e434ad91e9c'),
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.compoundV3CloseSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ market: EthereumAddress, collToken: EthereumAddress, baseToken: EthereumAddress, closeType: CloseStrategyType, owner: EthereumAddress }, string[]]> = [
        [
          {
            market: web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            collToken: web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            baseToken: web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            closeType: CloseStrategyType.TAKE_PROFIT_AND_STOP_LOSS_IN_DEBT,
            owner: web3Utils.toChecksumAddress('0x1031d218133afab8c2b819b1366c7e434ad91e9c')
          },
          [
            '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000006',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c'
          ]
        ],
        [
          {
            market: web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            collToken: web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            baseToken: web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            closeType: CloseStrategyType.TAKE_PROFIT_IN_COLLATERAL,
            owner: web3Utils.toChecksumAddress('0x1031d218133afab8c2b819b1366c7e434ad91e9c')
          },
          [
            '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c'
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.compoundV3CloseSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe("When testing subDataService.aaveV3LeverageManagementOnPriceGeneric", () => {
    describe("encode()", () => {
      const examples: Array<
        [
          string[],
          [
            collAsset: EthereumAddress,
            collAssetId: number,
            debtAsset: EthereumAddress,
            debtAssetId: number,
            marketAddr: EthereumAddress,
            targetRatio: number,
            owner: EthereumAddress
          ]
        ]
      > = [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            200,
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          ]
        ],
        [
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            200,
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(
          actual
        )} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(
            subDataService.aaveV3LeverageManagementOnPriceGeneric.encode(...actual)
          ).to.eql(expected);
        });
      });
    });

    describe("decode()", () => {
      const examples: Array<
        [
          {
            collAsset: EthereumAddress,
            collAssetId: number,
            debtAsset: EthereumAddress,
            debtAssetId: number,
            marketAddr: EthereumAddress,
            targetRatio: number,
            owner: EthereumAddress,
          },
          string[]
        ]
      > = [
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            collAssetId: 0,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            debtAssetId: 1,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            targetRatio: 200,
            owner: web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ]
        ],
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            collAssetId: 2,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            debtAssetId: 1,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            targetRatio: 200,
            owner: web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          },
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(
          actual
        )} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(
            subDataService.aaveV3LeverageManagementOnPriceGeneric.decode(actual)
          ).to.eql(expected);
        });
      });
    });
  });

  describe("When testing subDataService.aaveV3CloseGenericSubData", () => {
    describe("encode()", () => {
      const examples: Array<
        [
          string[],
          [
            collAsset: EthereumAddress,
            collAssetId: number,
            debtAsset: EthereumAddress,
            debtAssetId: number,
            closeType: CloseStrategyType,
            marketAddr: EthereumAddress,
            owner: EthereumAddress
          ]
        ]
      > = [
        // TAKE_PROFIT_IN_COLLATERAL
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            CloseStrategyType.TAKE_PROFIT_IN_COLLATERAL,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          ]
        ],
        // STOP_LOSS_IN_COLLATERAL
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            CloseStrategyType.STOP_LOSS_IN_COLLATERAL,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          ]
        ],
        // TAKE_PROFIT_IN_DEBT
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            CloseStrategyType.TAKE_PROFIT_IN_DEBT,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          ]
        ],
        // STOP_LOSS_IN_DEBT
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000003',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            CloseStrategyType.STOP_LOSS_IN_DEBT,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          ]
        ],
        // TAKE_PROFIT_AND_STOP_LOSS_IN_COLLATERAL
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000004',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            CloseStrategyType.TAKE_PROFIT_AND_STOP_LOSS_IN_COLLATERAL,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          ]
        ],
        // TAKE_PROFIT_IN_COLLATERAL_AND_STOP_LOSS_IN_DEBT
        [
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000005',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            CloseStrategyType.TAKE_PROFIT_IN_COLLATERAL_AND_STOP_LOSS_IN_DEBT,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          ]
        ],
        // TAKE_PROFIT_AND_STOP_LOSS_IN_DEBT
        [
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000006',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            CloseStrategyType.TAKE_PROFIT_AND_STOP_LOSS_IN_DEBT,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          ]
        ],
        // TAKE_PROFIT_IN_DEBT_AND_STOP_LOSS_IN_COLLATERAL
        [
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000007',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            CloseStrategyType.TAKE_PROFIT_IN_DEBT_AND_STOP_LOSS_IN_COLLATERAL,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(
          actual
        )} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(
            subDataService.aaveV3CloseGenericSubData.encode(...actual)
          ).to.eql(expected);
        });
      });
    });

    describe("decode()", () => {
      const examples: Array<
        [
          {
            collAsset: EthereumAddress,
            collAssetId: number,
            debtAsset: EthereumAddress,
            debtAssetId: number,
            closeType: CloseStrategyType,
            marketAddr: EthereumAddress,
            owner: EthereumAddress,
          },
          string[]
        ]
      > = [
        // TAKE_PROFIT_IN_COLLATERAL
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            collAssetId: 0,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            debtAssetId: 1,
            closeType: CloseStrategyType.TAKE_PROFIT_IN_COLLATERAL,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            owner: web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ]
        ],
        // STOP_LOSS_IN_COLLATERAL
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            collAssetId: 0,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            debtAssetId: 1,
            closeType: CloseStrategyType.STOP_LOSS_IN_COLLATERAL,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            owner: web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ]
        ],
        // TAKE_PROFIT_IN_DEBT
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            collAssetId: 0,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            debtAssetId: 1,
            closeType: CloseStrategyType.TAKE_PROFIT_IN_DEBT,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            owner: web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ]
        ],
        // STOP_LOSS_IN_DEBT
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            collAssetId: 0,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            debtAssetId: 1,
            closeType: CloseStrategyType.STOP_LOSS_IN_DEBT,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            owner: web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000003',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ]
        ],
        // TAKE_PROFIT_AND_STOP_LOSS_IN_COLLATERAL
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            collAssetId: 0,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            debtAssetId: 1,
            closeType: CloseStrategyType.TAKE_PROFIT_AND_STOP_LOSS_IN_COLLATERAL,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            owner: web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000004',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ]
        ],
        // TAKE_PROFIT_IN_COLLATERAL_AND_STOP_LOSS_IN_DEBT
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            collAssetId: 2,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            debtAssetId: 1,
            closeType: CloseStrategyType.TAKE_PROFIT_IN_COLLATERAL_AND_STOP_LOSS_IN_DEBT,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            owner: web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          },
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000005',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ]
        ],
        // TAKE_PROFIT_AND_STOP_LOSS_IN_DEBT
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            collAssetId: 2,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            debtAssetId: 1,
            closeType: CloseStrategyType.TAKE_PROFIT_AND_STOP_LOSS_IN_DEBT,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            owner: web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          },
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000006',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ]
        ],
        // TAKE_PROFIT_IN_DEBT_AND_STOP_LOSS_IN_COLLATERAL
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            collAssetId: 2,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            debtAssetId: 1,
            closeType: CloseStrategyType.TAKE_PROFIT_IN_DEBT_AND_STOP_LOSS_IN_COLLATERAL,
            marketAddr: web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            owner: web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
          },
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x0000000000000000000000000000000000000000000000000000000000000007',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(
          actual
        )} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(
            subDataService.aaveV3CloseGenericSubData.decode(actual)
          ).to.eql(expected);
        });
      });
    });
  });

  describe("When testing subDataService.aaveV3TsiOptimizedCloseGenericSubData", () => {
    const WETH = web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address);
    const USDC = web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address);
    const MARKET = web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39');
    const USER = web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890');

    const examples: Array<
      [
        string[],
        [
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          closeType: CloseStrategyType,
          marketAddr: EthereumAddress,
          user: EthereumAddress,
          tsi: string,
          slippage: string
        ]
      ]
    > = [
      // TAKE_PROFIT_IN_COLLATERAL, zero tsi and slippage
      [
        [
          '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
          '0x0000000000000000000000000000000000000000000000000000000000000000',
          '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
          '0x0000000000000000000000000000000000000000000000000000000000000001',
          '0x0000000000000000000000000000000000000000000000000000000000000000',
          '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
          '0x0000000000000000000000001234567890123456789012345678901234567890',
          '0x0000000000000000000000000000000000000000000000000000000000000000',
          '0x0000000000000000000000000000000000000000000000000000000000000000',
        ],
        [WETH, 0, USDC, 1, CloseStrategyType.TAKE_PROFIT_IN_COLLATERAL, MARKET, USER, '0', '0'],
      ],
      // STOP_LOSS_IN_DEBT
      [
        [
          '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
          '0x0000000000000000000000000000000000000000000000000000000000000000',
          '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
          '0x0000000000000000000000000000000000000000000000000000000000000001',
          '0x0000000000000000000000000000000000000000000000000000000000000003',
          '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
          '0x0000000000000000000000001234567890123456789012345678901234567890',
          '0x0000000000000000000000000000000000000000000000000de0b6b3a7640000',
          '0x000000000000000000000000000000000000000000000000002386f26fc10000',
        ],
        [WETH, 0, USDC, 1, CloseStrategyType.STOP_LOSS_IN_DEBT, MARKET, USER, '1000000000000000000', '10000000000000000'],
      ],
      // TAKE_PROFIT_IN_DEBT_AND_STOP_LOSS_IN_COLLATERAL, asset ids above uint8 range
      [
        [
          '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
          '0x000000000000000000000000000000000000000000000000000000000000012c',
          '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
          '0x0000000000000000000000000000000000000000000000000000000000000190',
          '0x0000000000000000000000000000000000000000000000000000000000000007',
          '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
          '0x0000000000000000000000001234567890123456789012345678901234567890',
          '0x00000000000000000000000000000000000000000000000000b1a2bc2ec50000',
          '0x0000000000000000000000000000000000000000000000000011c37937e08000',
        ],
        [WETH, 300, USDC, 400, CloseStrategyType.TAKE_PROFIT_IN_DEBT_AND_STOP_LOSS_IN_COLLATERAL, MARKET, USER, '50000000000000000', '5000000000000000'],
      ],
    ];

    describe("encode()", () => {
      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(
          actual
        )} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(
            subDataService.aaveV3TsiOptimizedCloseGenericSubData.encode(...actual)
          ).to.eql(expected);
        });
      });
    });

    describe("decode()", () => {
      examples.forEach(([encoded, [collAsset, collAssetId, debtAsset, debtAssetId, closeType, marketAddr, user, tsi, slippage]]) => {
        const expected = {
          collAsset, collAssetId, debtAsset, debtAssetId, closeType, marketAddr, owner: user, tsi, slippage,
        };

        it(`Given ${JSON.stringify(
          encoded
        )} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(
            subDataService.aaveV3TsiOptimizedCloseGenericSubData.decode(encoded)
          ).to.eql(expected);
        });
      });
    });
  });
  describe('When testing subDataService.aaveV3TsiOptimizedLeverageManagementSubData', () => {
    const WETH = web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address);
    const USDC = web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address);
    const MARKET = web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39');
    const USER = web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890');

    const examples: Array<
      [
        string[],
        [
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          marketAddr: EthereumAddress,
          user: EthereumAddress,
          ratioState: RatioState,
          minimumRatio: number,
          targetAmount: string,
          minPrice: number,
          maxPrice: number,
          tsi: string,
          slippage: string,
        ],
        [minPrice: string, maxPrice: string],
      ]
    > = [
      // Repay of 10 WETH between 1500 and 5000 USDC per WETH, 1% TSI, 0.5% slippage
      [
        [
          '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
          '0x0000000000000000000000000000000000000000000000000000000000000000',
          '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
          '0x0000000000000000000000000000000000000000000000000000000000000001',
          '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
          '0x0000000000000000000000001234567890123456789012345678901234567890',
          '0x0000000000000000000000000000000000000000000000000000000000000001',
          '0x0000000000000000000000000000000000000000000000000000000000000000',
          '0x0000000000000000000000000000000000000000000000008ac7230489e80000',
          '0x00000000000000000000000000000000000000000000005150ae84a8cdf00000',
          '0x00000000000000000000000000000000000000000000010f0cf064dd59200000',
          '0x000000000000000000000000000000000000000000000000002386f26fc10000',
          '0x0000000000000000000000000000000000000000000000000011c37937e08000',
        ],
        [WETH, 0, USDC, 1, MARKET, USER, RatioState.UNDER, 0, '10000000000000000000', 1500, 5000, '10000000000000000', '5000000000000000'],
        ['1500', '5000'],
      ],
      // Boost of 20000 USDC down to 125%, price of USDC in WETH, zero limits, asset ids above uint8 range
      [
        [
          '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
          '0x000000000000000000000000000000000000000000000000000000000000012c',
          '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
          '0x0000000000000000000000000000000000000000000000000000000000000190',
          '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
          '0x0000000000000000000000001234567890123456789012345678901234567890',
          '0x0000000000000000000000000000000000000000000000000000000000000000',
          '0x0000000000000000000000000000000000000000000000001158e460913d0000',
          '0x00000000000000000000000000000000000000000000000000000004a817c800',
          '0x0000000000000000000000000000000000000000000000000000b5e620f48000',
          '0x00000000000000000000000000000000000000000000000000019945ca262000',
          '0x0000000000000000000000000000000000000000000000000000000000000000',
          '0x0000000000000000000000000000000000000000000000000000000000000000',
        ],
        [WETH, 300, USDC, 400, MARKET, USER, RatioState.OVER, 125, '20000000000', 0.0002, 0.00045, '0', '0'],
        ['0.0002', '0.00045'],
      ],
    ];

    describe('encode()', () => {
      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV3TsiOptimizedLeverageManagementSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      examples.forEach(([encoded, [collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, user, ratioState, minimumRatio, targetAmount, , , tsi, slippage], [minPrice, maxPrice]]) => {
        const expected = {
          collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, owner: user, ratioState, minimumRatio, targetAmount, minPrice, maxPrice, tsi, slippage,
        };

        it(`Given ${JSON.stringify(encoded)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV3TsiOptimizedLeverageManagementSubData.decode(encoded)).to.eql(expected);
        });
      });
    });
  });
  describe('When testing subDataService.sparkLeverageManagementOnPriceSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, marketAddr: EthereumAddress, targetRatio: number]] > = 
      [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            200,
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(
          actual
        )} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkLeverageManagementOnPriceSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, marketAddr: EthereumAddress, targetRatio: number}, SubData]> = 
      [
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            collAssetId: 2,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            debtAssetId: 4,
            marketAddr: web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            targetRatio: 175
          }
        , 
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000004',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x00000000000000000000000000000000000000000000000018493fba64ef0000'
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(
          actual
        )} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkLeverageManagementOnPriceSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });
  describe('When testing subDataService.sparkCloseGenericSubData', () => {
    describe('encode()', () => {
      const examples: Array<[
        SubData,
        [
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          closeType: CloseStrategyType,
          marketAddr: EthereumAddress,
          user: EthereumAddress,
        ]
      ]> = [
        [
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000004',
            '0x0000000000000000000000000000000000000000000000000000000000000005',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            4,
            CloseStrategyType.TAKE_PROFIT_IN_COLLATERAL_AND_STOP_LOSS_IN_DEBT,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkCloseGenericSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[
        {
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          closeType: CloseStrategyType,
          marketAddr: EthereumAddress,
          owner: EthereumAddress,
        },
        SubData,
      ]> = [
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            collAssetId: 2,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            debtAssetId: 4,
            closeType: CloseStrategyType.TAKE_PROFIT_IN_COLLATERAL_AND_STOP_LOSS_IN_DEBT,
            marketAddr: web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            owner: web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          },
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000004',
            '0x0000000000000000000000000000000000000000000000000000000000000005',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkCloseGenericSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.sparkGenericLeverageManagementSubData', () => {
    describe('encode()', () => {
      const examples: Array<[
        SubData,
        [targetRatio: number, ratioState: RatioState, market: EthereumAddress, user: EthereumAddress]
      ]> = [
        [
          [
            '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
          [
            180,
            RatioState.UNDER,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          ],
        ],
        [
          [
            '0x00000000000000000000000000000000000000000000000016345785d8a00000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
          [
            160,
            RatioState.OVER,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkGenericLeverageManagementSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[
        { targetRatio: number, ratioState: RatioState },
        SubData,
      ]> = [
        [
          { targetRatio: 180, ratioState: RatioState.UNDER },
          [
            '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
        ],
        [
          { targetRatio: 160, ratioState: RatioState.OVER },
          [
            '0x00000000000000000000000000000000000000000000000016345785d8a00000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkGenericLeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.sparkGenericLiquidationProtectionSubData', () => {
    describe('encode()', () => {
      const examples: Array<[
        SubData,
        [targetRatio: number, ratioState: RatioState, market: EthereumAddress, user: EthereumAddress]
      ]> = [
        [
          [
            '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
          [
            180,
            RatioState.UNDER,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          ],
        ],
        [
          [
            '0x00000000000000000000000000000000000000000000000016345785d8a00000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
          [
            160,
            RatioState.OVER,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkGenericLiquidationProtectionSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[
        { targetRatio: number, ratioState: RatioState },
        SubData,
      ]> = [
        [
          { targetRatio: 180, ratioState: RatioState.UNDER },
          [
            '0x00000000000000000000000000000000000000000000000018fae27693b40000',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
        ],
        [
          { targetRatio: 160, ratioState: RatioState.OVER },
          [
            '0x00000000000000000000000000000000000000000000000016345785d8a00000',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkGenericLiquidationProtectionSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.sparkLeverageManagementOnPriceGenericSubData', () => {
    describe('encode()', () => {
      const examples: Array<[
        SubData,
        [
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          marketAddr: EthereumAddress,
          targetRatio: number,
          user: EthereumAddress,
        ]
      ]> = [
        [
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            200,
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          ],
        ],
        [
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000004',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x00000000000000000000000000000000000000000000000022b1c8c1227a0000',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
          [
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            4,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            250,
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkLeverageManagementOnPriceGenericSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[
        {
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          marketAddr: EthereumAddress,
          targetRatio: number,
          user: EthereumAddress,
        },
        SubData,
      ]> = [
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            collAssetId: 0,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            debtAssetId: 1,
            marketAddr: web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            targetRatio: 200,
            user: web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          },
          [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000000',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x0000000000000000000000000000000000000000000000000000000000000001',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
        ],
        [
          {
            collAsset: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            collAssetId: 2,
            debtAsset: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            debtAssetId: 4,
            marketAddr: web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            targetRatio: 250,
            user: web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
          },
          [
            '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
            '0x0000000000000000000000000000000000000000000000000000000000000002',
            '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            '0x0000000000000000000000000000000000000000000000000000000000000004',
            '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
            '0x00000000000000000000000000000000000000000000000022b1c8c1227a0000',
            '0x0000000000000000000000001234567890123456789012345678901234567890',
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.sparkLeverageManagementOnPriceGenericSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });
  describe('When testing subDataService.aaveV4LeverageManagementSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [spoke: EthereumAddress, owner: EthereumAddress, ratioState: RatioState, targetRatio: number]]> = [
        [
          ["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x0000000000000000000000000000000000000000000000000000000000000001","0x00000000000000000000000000000000000000000000000014d1120d7b160000","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"],
          [web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'), web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'), RatioState.UNDER, 150]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.aaveV4LeverageManagementSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ spoke: EthereumAddress, owner: EthereumAddress, ratioState: RatioState, targetRatio: number }, SubData]> = [
        [
          {
            spoke: web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            owner: web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            ratioState: RatioState.UNDER,
            targetRatio: 150,
          },
          ["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x0000000000000000000000000000000000000000000000000000000000000001","0x00000000000000000000000000000000000000000000000014d1120d7b160000","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV4LeverageManagementSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.aaveV4LeverageManagementOnPriceSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [spoke: EthereumAddress, owner: EthereumAddress, collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, ratioState: RatioState, targetRatio: number]]> = [
        [
          ["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2","0x000000000000000000000000000000000000000000000000000000000000000a","0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48","0x0000000000000000000000000000000000000000000000000000000000000014","0x0000000000000000000000000000000000000000000000000000000000000000","0x00000000000000000000000000000000000000000000000016345785d8a00000","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"],
          [
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'), web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'), 10,
            web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'), 20,
            RatioState.OVER, 160
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.aaveV4LeverageManagementOnPriceSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ spoke: EthereumAddress, owner: EthereumAddress, collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, ratioState: RatioState, targetRatio: number }, SubData]> = [
        [
          {
            spoke: web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            owner: web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            collAsset: web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            collAssetId: 10,
            debtAsset: web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            debtAssetId: 20,
            ratioState: RatioState.OVER,
            targetRatio: 160,
          },
          ["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2","0x000000000000000000000000000000000000000000000000000000000000000a","0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48","0x0000000000000000000000000000000000000000000000000000000000000014","0x0000000000000000000000000000000000000000000000000000000000000000","0x00000000000000000000000000000000000000000000000016345785d8a00000","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV4LeverageManagementOnPriceSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.aaveV4CloseSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [spoke: EthereumAddress, owner: EthereumAddress, collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, closeType: CloseStrategyType]]> = [
        [
          ["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2","0x000000000000000000000000000000000000000000000000000000000000000a","0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48","0x0000000000000000000000000000000000000000000000000000000000000014","0x0000000000000000000000000000000000000000000000000000000000000001","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"],
          [
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'), web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'), 10,
            web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'), 20,
            CloseStrategyType.STOP_LOSS_IN_COLLATERAL
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.aaveV4CloseSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ spoke: EthereumAddress, owner: EthereumAddress, collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, closeType: CloseStrategyType }, SubData]> = [
        [
          {
            spoke: web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            owner: web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            collAsset: web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            collAssetId: 10,
            debtAsset: web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            debtAssetId: 20,
            closeType: CloseStrategyType.STOP_LOSS_IN_COLLATERAL,
          },
          ["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2","0x000000000000000000000000000000000000000000000000000000000000000a","0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48","0x0000000000000000000000000000000000000000000000000000000000000014","0x0000000000000000000000000000000000000000000000000000000000000001","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV4CloseSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing subDataService.aaveV4CollateralSwitchSubData', () => {
    describe('encode()', () => {
      const examples: Array<[SubData, [spoke: EthereumAddress, owner: EthereumAddress, fromAsset: EthereumAddress, fromAssetId: number, toAsset: EthereumAddress, toAssetId: number, amountToSwitch: string]]> = [
        [
          ["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2","0x000000000000000000000000000000000000000000000000000000000000000a","0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48","0x0000000000000000000000000000000000000000000000000000000000000014","0x0000000000000000000000000000000000000000000000000de0b6b3a7640000","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"],
          [
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'), web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'), 10,
            web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'), 20,
            '1000000000000000000'
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${expected}`, () => {
          expect(subDataService.aaveV4CollateralSwitchSubData.encode(...actual)).to.eql(expected);
        });
      });
    });

    describe('decode()', () => {
      const examples: Array<[{ spoke: EthereumAddress, owner: EthereumAddress, fromAsset: EthereumAddress, fromAssetId: number, toAsset: EthereumAddress, toAssetId: number, amountToSwitch: string }, SubData]> = [
        [
          {
            spoke: web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            owner: web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            fromAsset: web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            fromAssetId: 10,
            toAsset: web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            toAssetId: 20,
            amountToSwitch: '1000000000000000000'
          },
          ["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2","0x000000000000000000000000000000000000000000000000000000000000000a","0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48","0x0000000000000000000000000000000000000000000000000000000000000014","0x0000000000000000000000000000000000000000000000000de0b6b3a7640000","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(subDataService.aaveV4CollateralSwitchSubData.decode(actual)).to.eql(expected);
        });
      });
    });
  });
});
