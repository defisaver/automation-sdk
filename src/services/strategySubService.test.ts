import { expect } from 'chai';
import { otherAddresses } from '@defisaver/sdk';
import { getAssetInfo, MAXUINT } from '@defisaver/tokens';
import * as web3Utils from 'web3-utils';

import { Bundles, ChainId, CloseToAssetType, OrderType, RatioState, Strategies } from '../types/enums';
import type { EthereumAddress, StrategyOrBundleIds, SubData, TriggerData } from '../types';

import '../configuration';
import {
  liquityEncode,
  makerEncode,
  aaveV3Encode,
  compoundV3Encode,
  exchangeEncode,
  crvUSDEncode,
  morphoBlueEncode,
  sparkEncode,
  aaveV4Encode,
} from './strategySubService';

describe('Feature: strategySubService.ts', () => {
  describe('When testing strategySubService.makerEncode', () => {
    // @ts-ignore // TODO - this requires change in @defisaver/tokens
    const mcdCdpManagerAddr = otherAddresses(ChainId.Ethereum).McdCdpManager;

    describe('repayFromSavings()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          bundleId: StrategyOrBundleIds, vaultId: number, triggerRepayRatio: number, targetRepayRatio: number,
          isBundle?: boolean, chainId?: ChainId, daiAddr?: EthereumAddress, mcdCdpManagerAddr?: EthereumAddress,
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.MAKER_REPAY_FROM_SMART_SAVINGS_RARI,
            true,
            ['0x00000000000000000000000000000000000000000000000000000000000000de000000000000000000000000000000000000000000000000136dcc951d8c00000000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x00000000000000000000000000000000000000000000000000000000000000de', '0x00000000000000000000000000000000000000000000000018fae27693b40000',
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000005ef30b9986345249bc32d8928b7ee64de9435e39',
            ],
          ],
          [
            Bundles.MainnetIds.MAKER_REPAY_FROM_SMART_SAVINGS_RARI,
            222,
            140,
            180,
            true,
            ChainId.Ethereum,
            getAssetInfo('DAI').address,
            mcdCdpManagerAddr,
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(makerEncode.repayFromSavings(...actual)).to.eql(expected);
        });
      });
    });

    describe('closeOnPrice()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          vaultId: number, ratioState: RatioState, price: string, closeToAssetAddr: EthereumAddress,
          chainlinkCollAddress: EthereumAddress, chainId?: ChainId, daiAddr?: EthereumAddress, mcdCdpManagerAddr?: EthereumAddress,
        ]
      ]> = [
        [
          [
            Strategies.MainnetIds.MAKER_CLOSE_ON_PRICE_TO_DAI,
            false,
            ['0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c5990000000000000000000000000000000000000000000000000000000002cc9e4c0000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x0000000000000000000000000000000000000000000000000000000000000078', '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
              '0x0000000000000000000000005ef30b9986345249bc32d8928b7ee64de9435e39',
            ],
          ],
          [
            120,
            RatioState.OVER,
            '0.469643',
            getAssetInfo('DAI').address,
            getAssetInfo('WBTC').address,
            ChainId.Ethereum,
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(makerEncode.closeOnPrice(...actual)).to.eql(expected);
        });
      });
    });

    describe('trailingStop()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          vaultId: number, triggerPercentage: number, closeToAssetAddr: EthereumAddress, chainlinkCollAddress: EthereumAddress,
          roundId: number, chainId: ChainId, daiAddr?: EthereumAddress, mcdCdpManagerAddr?: EthereumAddress,
        ]
      ]> = [
        [
          [
            Strategies.MainnetIds.MAKER_TRAILING_STOP_LOSS_TO_COLL,
            false,
            ['0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599000000000000000000000000000000000000000000000000000000055ae82600000000000000000000000000000000000000000000000000000000000000007b'],
            [
              '0x000000000000000000000000000000000000000000000000000000000000096e', '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000005ef30b9986345249bc32d8928b7ee64de9435e39',
            ],
          ],
          [
            2414,
            230,
            getAssetInfo('WBTC').address,
            getAssetInfo('WBTC').address,
            123,
            ChainId.Ethereum,
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(makerEncode.trailingStop(...actual)).to.eql(expected);
        });
      });
    });

    describe('leverageManagement()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          vaultId: number, triggerRatio: number, targetRatio: number, ratioState: RatioState,
          isBoost: boolean, daiAddr?: EthereumAddress,
        ]
      ]> = [
        // Repay scenario (isBoost=false, RatioState.UNDER)
        [
          [
            Bundles.MainnetIds.MAKER_REPAY,
            true,
            ['0x00000000000000000000000000000000000000000000000000000000000000de000000000000000000000000000000000000000000000000136dcc951d8c00000000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x00000000000000000000000000000000000000000000000000000000000000de', '0x00000000000000000000000000000000000000000000000018fae27693b40000',
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            ],
          ],
          [
            222, // vaultId
            140, // triggerRatio
            180, // targetRatio
            RatioState.UNDER, // ratioState
            false, // isBoost
          ]
        ],
        // Boost scenario (isBoost=true, RatioState.OVER)
        [
          [
            Bundles.MainnetIds.MAKER_BOOST,
            true,
            ['0x000000000000000000000000000000000000000000000000000000000000014d00000000000000000000000000000000000000000000000026db992a3b1800000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x000000000000000000000000000000000000000000000000000000000000014d', '0x00000000000000000000000000000000000000000000000022b1c8c1227a0000',
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
            ],
          ],
          [
            333, // vaultId
            280, // triggerRatio
            250, // targetRatio
            RatioState.OVER, // ratioState
            true, // isBoost
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(makerEncode.leverageManagement(...actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing strategySubService.liquityEncode', () => {
    describe('closeOnPrice()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          priceOverOrUnder: RatioState, price: string, closeToAssetAddr: EthereumAddress, chainlinkCollAddress: EthereumAddress,
          chainId?: ChainId, collAddr?: EthereumAddress, debtAddr?: EthereumAddress,
        ]
      ]> = [
        [
          [
            Strategies.MainnetIds.LIQUITY_CLOSE_ON_PRICE_TO_COLL,
            false,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000000000000000000000000000000000001c027053000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
            ],
          ],
          [
            RatioState.OVER,
            '1203',
            getAssetInfo('WETH').address,
            getAssetInfo('WETH').address,
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(liquityEncode.closeOnPrice(...actual)).to.eql(expected);
        });
      });
    });

    describe('trailingStop()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          triggerPercentage: number, closeToAssetAddr: EthereumAddress, chainlinkCollAddress: EthereumAddress, roundId: number,
          chainId?: ChainId, collAddr?: EthereumAddress, debtAddr?: EthereumAddress,
        ]
      ]> = [
        [
          [
            Strategies.MainnetIds.LIQUITY_TRAILING_STOP_LOSS_TO_COLL,
            false,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000000000000000000000000000000000055ae826000000000000000000000000000000000000000000000000000000000000000c97'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
            ],
          ],
          [
            230,
            getAssetInfo('WETH').address,
            getAssetInfo('WETH').address,
            3223,
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(liquityEncode.trailingStop(...actual)).to.eql(expected);
        });
      });
    });

    describe('paybackFromChickenBondStrategySub()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          proxyAddress: EthereumAddress, ratio: number, sourceId: string, sourceType: number, ratioState: RatioState,
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.LIQUITY_PAYBACK_USING_CHICKEN_BOND,
            true,
            ['0x0000000000000000000000002439d211133afab8f2b819b1066c7e434ad94e9e0000000000000000000000000000000000000000000000002dcbf4840eca00000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x000000000000000000000000000000000000000000000000000000000000007b', '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0', '0x000000000000000000000000b9d7dddca9a4ac480991865efef82e01273f79c3',
            ],
          ],
          [
            web3Utils.toChecksumAddress('0x2439d211133AFaB8F2B819B1066c7E434Ad94E9e'),
            330,
            '123',
            0,
            RatioState.OVER
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(liquityEncode.paybackFromChickenBondStrategySub(...actual)).to.eql(expected);
        });
      });
    });

    describe('dsrPayback()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [proxyAddress: EthereumAddress, triggerRatio: number, targetRatio: number],
      ]> = [
        [
          [
            Strategies.MainnetIds.LIQUITY_DSR_PAYBACK,
            false,
            ['0x0000000000000000000000002439d211133afab8f2b819b1066c7e434ad94e9e000000000000000000000000000000000000000000000000250dbeda8e4b00000000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x0000000000000000000000000000000000000000000000000000000000000001', '0x00000000000000000000000000000000000000000000000029a2241af62c0000',
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
            ],
          ],
          [web3Utils.toChecksumAddress('0x2439d211133AFaB8F2B819B1066c7E434Ad94E9e'), 267, 300]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(liquityEncode.dsrPayback(...actual)).to.eql(expected);
        });
      });
    });

    describe('debtInFrontRepay()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [proxyAddress: EthereumAddress, debtInFrontMin: string, targetRatioIncrease: number],
      ]> = [
        [
          [
            Strategies.MainnetIds.LIQUITY_DEBT_IN_FRONT_REPAY,
            false,
            ['0x000000000000000000000000235d6a8db3c57c3f7b4eba749e1738db6093732a0000000000000000000000000000000000000000019d971e4fe8401e74000000'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000005f98805a4e8be255a32880fdec7f6728c6568ba0',
              '0x000000000000000000000000000000000000000000000000063eb89da4ed0000', '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000000'
            ],
          ],
          [web3Utils.toChecksumAddress('0x235d6A8DB3C57c3f7b4ebA749E1738Db6093732a'), '500000000', 45]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(liquityEncode.debtInFrontRepay(...actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing strategySubService.aaveV3Encode', () => {
    describe('closeToAsset()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          isBundle: boolean,
          triggerData: {
            baseTokenAddress: EthereumAddress, quoteTokenAddress: EthereumAddress, price: number, ratioState: RatioState
          },
          subData: {
            collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number,
          },
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.AAVE_V3_CLOSE_TO_COLLATERAL,
            true,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000006b175474e89094c44da98b954eedeac495271d0f00000000000000000000000000000000000000000000000000000026e1f9c6000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000000000000000000000000000000000000000000015',
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000000000000000000000000000000000000000000020',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_CLOSE_TO_COLLATERAL,
            true,
            {
              baseTokenAddress: getAssetInfo('WETH').address, quoteTokenAddress: getAssetInfo('DAI').address, price: 1670, ratioState: RatioState.OVER
            },
            {
              collAsset: getAssetInfo('WETH').address, collAssetId: 21, debtAsset: getAssetInfo('DAI').address, debtAssetId: 32,
            },
          ]
        ],
        [
          [
            Bundles.MainnetIds.AAVE_V3_CLOSE_TO_DEBT,
            true,
            ['0x000000000000000000000000514910771af9ca656af840dff83e8264ecf986ca0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f0000000000000000000000000000000000000000000000000000000000084d000000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000000000000000000000000000000000000000000015',
              '0x000000000000000000000000514910771af9ca656af840dff83e8264ecf986ca', '0x0000000000000000000000000000000000000000000000000000000000000020',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_CLOSE_TO_DEBT,
            true,
            {
              baseTokenAddress: getAssetInfo('LINK').address, quoteTokenAddress: getAssetInfo('DAI').address, price: 0.00544, ratioState: RatioState.UNDER
            },
            {
              collAsset: getAssetInfo('DAI').address, collAssetId: 21, debtAsset: getAssetInfo('LINK').address, debtAssetId: 32,
            },
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV3Encode.closeToAsset(...actual)).to.eql(expected);
        });
      });
    });

    describe('closeToAssetWithMaximumGasPrice()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          isBundle: boolean,
          triggerData: {
            baseTokenAddress: EthereumAddress, quoteTokenAddress: EthereumAddress, price: number, ratioState: RatioState,  maximumGasPrice: number
          },
          subData: {
            collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number,
          },
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.AAVE_V3_CLOSE_TO_COLLATERAL,
            true,
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000006b175474e89094c44da98b954eedeac495271d0f00000000000000000000000000000000000000000000000000000026e1f9c6000000000000000000000000000000000000000000000000000000000000000000',
              '0x00000000000000000000000000000000000000000000000000000002cb417800',
            ],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', '0x0000000000000000000000000000000000000000000000000000000000000015',
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000000000000000000000000000000000000000000020',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_CLOSE_TO_COLLATERAL,
            true,
            {
              baseTokenAddress: getAssetInfo('WETH').address, quoteTokenAddress: getAssetInfo('DAI').address, price: 1670, ratioState: RatioState.OVER, maximumGasPrice: 12,
            },
            {
              collAsset: getAssetInfo('WETH').address, collAssetId: 21, debtAsset: getAssetInfo('DAI').address, debtAssetId: 32,
            },
          ]
        ],
        [
          [
            Bundles.MainnetIds.AAVE_V3_CLOSE_TO_DEBT,
            true,
            [
              '0x000000000000000000000000514910771af9ca656af840dff83e8264ecf986ca0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f0000000000000000000000000000000000000000000000000000000000084d000000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000004a817c8000',
            ],
            [
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f', '0x0000000000000000000000000000000000000000000000000000000000000015',
              '0x000000000000000000000000514910771af9ca656af840dff83e8264ecf986ca', '0x0000000000000000000000000000000000000000000000000000000000000020',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_CLOSE_TO_DEBT,
            true,
            {
              baseTokenAddress: getAssetInfo('LINK').address, quoteTokenAddress: getAssetInfo('DAI').address, price: 0.00544, ratioState: RatioState.UNDER, maximumGasPrice: 320,
            },
            {
              collAsset: getAssetInfo('DAI').address, collAssetId: 21, debtAsset: getAssetInfo('LINK').address, debtAssetId: 32,
            },
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV3Encode.closeToAssetWithMaximumGasPrice(...actual)).to.eql(expected);
        });
      });
    });

    describe('leverageManagementOnPrice()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          isBundle: boolean,
          triggerData: {
            baseTokenAddress: EthereumAddress, quoteTokenAddress: EthereumAddress, price: number, state: RatioState.UNDER
          },
          subData: {
            collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, marketAddr: EthereumAddress, targetRatio: number,
          },
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.AAVE_V3_OPEN_ORDER_FROM_COLLATERAL,
            true,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000006b175474e89094c44da98b954eedeac495271d0f0000000000000000000000000000000000000000000000000000007acead34980000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x000000000000000000000000000000000000000000000000000000000000000a',
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
              '0x0000000000000000000000000000000000000000000000000000000000000004',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_OPEN_ORDER_FROM_COLLATERAL,
            true,
            {
              baseTokenAddress: getAssetInfo('WETH').address, quoteTokenAddress: getAssetInfo('DAI').address, price: 5274.534678, state: RatioState.UNDER
            },
            {
              collAsset: getAssetInfo('WETH').address,
              collAssetId: 10,
              debtAsset: getAssetInfo('DAI').address,
              debtAssetId: 4,
              marketAddr: '0x2f39d218133afab8f2b819b1066c7e434ad94e9e',
              targetRatio: 200,
            },
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV3Encode.leverageManagementOnPrice(...actual)).to.eql(expected);
        });
      });
    });

    describe('leverageManagementOnPriceGeneric()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          price: number,
          ratioState: RatioState,
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          marketAddr: EthereumAddress,
          targetRatio: number,
          user: EthereumAddress
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_REPAY_ON_PRICE,
            true,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000000000000000000000000000000000026e1f9c6000000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
              '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_REPAY_ON_PRICE,
            1670,
            RatioState.UNDER,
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
            Bundles.MainnetIds.AAVE_V3_EOA_BOOST_ON_PRICE,
            true,
            ['0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb480000000000000000000000000000000000000000000000000000000002faf0800000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
              '0x0000000000000000000000000000000000000000000000000000000000000002',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
              '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_BOOST_ON_PRICE,
            0.5,
            RatioState.OVER,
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
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV3Encode.leverageManagementOnPriceGeneric(...actual)).to.eql(expected);
        });
      });
    });

    describe('closeOnPriceGeneric()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          marketAddr: EthereumAddress,
          user: EthereumAddress,
          stopLossPrice: number,
          stopLossType: CloseToAssetType,
          takeProfitPrice: number,
          takeProfitType: CloseToAssetType
        ]
      ]> = [
        // Stop loss only (to debt)
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            true,
             ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000003',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            1500, // stopLossPrice
            CloseToAssetType.DEBT, // stopLossType
            0, // takeProfitPrice
            CloseToAssetType.COLLATERAL, // takeProfitType (not used since price is 0)
          ]
        ],
        // Take profit only (to collateral)
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            true,
             ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb480000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000746a528800'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            0, // stopLossPrice
            CloseToAssetType.DEBT, // stopLossType (not used since price is 0)
            5000, // takeProfitPrice
            CloseToAssetType.COLLATERAL, // takeProfitType
          ]
        ],
        // Both stop loss and take profit with useOnBehalf
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            true,
             ['0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000005d21dba000'],
            [
              '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
              '0x0000000000000000000000000000000000000000000000000000000000000002',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000004',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            1500, // stopLossPrice
            CloseToAssetType.COLLATERAL, // stopLossType
            4000, // takeProfitPrice
            CloseToAssetType.COLLATERAL, // takeProfitType
          ]
        ],
        // Stop loss only (to collateral) - CloseStrategyType.STOP_LOSS_IN_COLLATERAL
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            true,
             ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            1500, // stopLossPrice
            CloseToAssetType.COLLATERAL, // stopLossType
            0, // takeProfitPrice
            CloseToAssetType.DEBT, // takeProfitType (not used since price is 0)
          ]
        ],
        // Take profit only (to debt) - CloseStrategyType.TAKE_PROFIT_IN_DEBT
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            true,
             ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb480000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000746a528800'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000002',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            0, // stopLossPrice
            CloseToAssetType.COLLATERAL, // stopLossType (not used since price is 0)
            5000, // takeProfitPrice
            CloseToAssetType.DEBT, // takeProfitType
          ]
        ],
        // Take profit in collateral and stop loss in debt - CloseStrategyType.TAKE_PROFIT_IN_COLLATERAL_AND_STOP_LOSS_IN_DEBT
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            true,
             ['0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000005d21dba000'],
            [
              '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
              '0x0000000000000000000000000000000000000000000000000000000000000002',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000005',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            1500, // stopLossPrice
            CloseToAssetType.DEBT, // stopLossType
            4000, // takeProfitPrice
            CloseToAssetType.COLLATERAL, // takeProfitType
          ]
        ],
        // Both stop loss and take profit in debt - CloseStrategyType.TAKE_PROFIT_AND_STOP_LOSS_IN_DEBT
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            true,
             ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000005d21dba000'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000006',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            1500, // stopLossPrice
            CloseToAssetType.DEBT, // stopLossType
            4000, // takeProfitPrice
            CloseToAssetType.DEBT, // takeProfitType
          ]
        ],
        // Take profit in debt and stop loss in collateral - CloseStrategyType.TAKE_PROFIT_IN_DEBT_AND_STOP_LOSS_IN_COLLATERAL
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            true,
             ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000005d21dba000'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000007',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000009876543210987654321098765432109876543210',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x9876543210987654321098765432109876543210'),
            1500, // stopLossPrice
            CloseToAssetType.COLLATERAL, // stopLossType
            4000, // takeProfitPrice
            CloseToAssetType.DEBT, // takeProfitType
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV3Encode.closeOnPriceGeneric(...actual)).to.eql(expected);
        });
      });
    });

    describe('tsiOptimizedCloseOnPriceGeneric()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          marketAddr: EthereumAddress,
          user: EthereumAddress,
          tsi: string,
          slippage: string,
          stopLossPrice: number,
          stopLossType: CloseToAssetType,
          takeProfitPrice: number,
          takeProfitType: CloseToAssetType
        ]
      ]> = [
        // Stop loss only (to debt)
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_TSI_OPTIMIZED_CLOSE,
            true,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000003',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
              '0x0000000000000000000000000000000000000000000000000de0b6b3a7640000',
              '0x000000000000000000000000000000000000000000000000002386f26fc10000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_TSI_OPTIMIZED_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            '1000000000000000000', // tsi
            '10000000000000000', // slippage
            1500, // stopLossPrice
            CloseToAssetType.DEBT, // stopLossType
            0, // takeProfitPrice
            CloseToAssetType.COLLATERAL, // takeProfitType (not used since price is 0)
          ]
        ],
        // Take profit only (to collateral), zero tsi and slippage
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_TSI_OPTIMIZED_CLOSE,
            true,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb480000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000746a528800'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_TSI_OPTIMIZED_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            '0', // tsi
            '0', // slippage
            0, // stopLossPrice
            CloseToAssetType.DEBT, // stopLossType (not used since price is 0)
            5000, // takeProfitPrice
            CloseToAssetType.COLLATERAL, // takeProfitType
          ]
        ],
        // Take profit (to debt) and stop loss (to collateral)
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_TSI_OPTIMIZED_CLOSE,
            true,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000005d21dba000'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000007',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
              '0x00000000000000000000000000000000000000000000000000b1a2bc2ec50000',
              '0x0000000000000000000000000000000000000000000000000011c37937e08000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_TSI_OPTIMIZED_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            '50000000000000000', // tsi
            '5000000000000000', // slippage
            1500, // stopLossPrice
            CloseToAssetType.COLLATERAL, // stopLossType
            4000, // takeProfitPrice
            CloseToAssetType.DEBT, // takeProfitType
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV3Encode.tsiOptimizedCloseOnPriceGeneric(...actual)).to.eql(expected);
        });
      });
    });

    describe('tsiOptimizedLeverageManagementGeneric()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          isBoost: boolean,
          price: number,
          priceState: RatioState,
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          marketAddr: EthereumAddress,
          user: EthereumAddress,
          minimumRatio: number,
          targetAmount: string,
          minPrice: number,
          maxPrice: number,
          tsi: string,
          slippage: string,
        ]
      ]> = [
        // Repay of 10 WETH when the price drops under 1500
        [
          [
            Bundles.MainnetIds.AAVE_V3_SW_TSI_OPTIMIZED_REPAY,
            true,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000000000000000000000000000008ac7230489e80000',
              '0x00000000000000000000000000000000000000000000003635c9adc5dea00000',
              '0x000000000000000000000000000000000000000000000056bc75e2d631000000',
              '0x000000000000000000000000000000000000000000000000002386f26fc10000',
              '0x0000000000000000000000000000000000000000000000000011c37937e08000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_SW_TSI_OPTIMIZED_REPAY,
            false,
            1500,
            RatioState.UNDER,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            0, // minimumRatio
            '10000000000000000000', // targetAmount
            1000, // minPrice
            1600, // maxPrice
            '10000000000000000', // tsi
            '5000000000000000', // slippage
          ],
        ],
        // EOA boost of 20000 USDC when the price drops under 4000.5, sub data ratio state still boost
        [
          [
            Bundles.MainnetIds.AAVE_V3_EOA_TSI_OPTIMIZED_BOOST,
            true,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb480000000000000000000000000000000000000000000000000000005d24d690800000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000000000000000000000000000001158e460913d0000',
              '0x00000000000000000000000000000000000000000000000000000004a817c800',
              '0x0000000000000000000000000000000000000000000000000000b5e620f48000',
              '0x00000000000000000000000000000000000000000000000000019945ca262000',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.AAVE_V3_EOA_TSI_OPTIMIZED_BOOST,
            true,
            4000.5,
            RatioState.UNDER,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            125, // minimumRatio
            '20000000000', // targetAmount
            0.0002, // minPrice
            0.00045, // maxPrice
            '0', // tsi
            '0', // slippage
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV3Encode.tsiOptimizedLeverageManagementGeneric(...actual)).to.eql(expected);
        });
      });
    });

    describe('collateralSwitch()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          fromAsset: EthereumAddress,
          fromAssetId: number,
          toAsset: EthereumAddress,
          toAssetId: number,
          marketAddr: EthereumAddress,
          amountToSwitch: string,
          baseTokenAddress: EthereumAddress,
          quoteTokenAddress: EthereumAddress,
          price: number,
          state: RatioState,
        ]
      ]> = [
        // WETH -> USDC, price 100000, state UNDER
        [
          [
            Strategies.MainnetIds.AAVE_V3_COLLATERAL_SWITCH,
            false,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000009184e72a0000000000000000000000000000000000000000000000000000000000000000001'],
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
          [
            Strategies.MainnetIds.AAVE_V3_COLLATERAL_SWITCH,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            '10000000000000000000', // 10 WETH
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            100000,
            RatioState.UNDER,
          ]
        ],
        // USDC -> WETH, price 0.00001, state OVER
        [
          [
            Strategies.MainnetIds.AAVE_V3_COLLATERAL_SWITCH,
            false,
            ['0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc200000000000000000000000000000000000000000000000000000000000003e80000000000000000000000000000000000000000000000000000000000000000'],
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
          [
            Strategies.MainnetIds.AAVE_V3_COLLATERAL_SWITCH,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            MAXUINT, // MaxUint256
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0.00001,
            RatioState.OVER,
          ]
        ],
        // WETH -> WBTC, price 1, state UNDER
        [
          [
            Strategies.MainnetIds.AAVE_V3_COLLATERAL_SWITCH,
            false,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c5990000000000000000000000000000000000000000000000000000000005f5e1000000000000000000000000000000000000000000000000000000000000000001'],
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
          [
            Strategies.MainnetIds.AAVE_V3_COLLATERAL_SWITCH,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            '5000000000000000000', // 5 WETH
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            1,
            RatioState.UNDER,
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV3Encode.collateralSwitch(...actual)).to.eql(expected);
        });
      });
    });

    describe('collateralSwitchGeneric()', () => {
      const strategyId = 12345;
      const fromAsset = web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address);
      const toAsset = web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address);
      const marketAddr = web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39');
      const user = web3Utils.toChecksumAddress('0x1234567890abcdef1234567890abcdef12345678');
      const examples: Array<[RatioState, string, string, string]> = [
        [
          RatioState.UNDER,
          '10000000000000000000',
          '0x0000000000000000000000000000000000000000000000008ac7230489e80000',
          '0000000000000000000000000000000000000000000000000000000000000001',
        ],
        [
          RatioState.OVER,
          MAXUINT,
          '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
          '0000000000000000000000000000000000000000000000000000000000000000',
        ],
      ];

      examples.forEach(([state, amountToSwitch, encodedAmount, encodedState]) => {
        it(`encodes a generic collateral switch with the supplied quote pair and state ${state}`, () => {
          const expectedTrigger = `0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc200000000000000000000000000000000000000000000000000000000000003e8${encodedState}`;
          const expectedSubData: SubData = [
            '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
            '0x0000000000000000000000000000000000000000000000000000000000000100',
            '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            '0x000000000000000000000000000000000000000000000000000000000000ffff',
            '0x00000000000000000000000087870bca3f3fd6335c3f4ce8392d69d0b4161d39',
            encodedAmount,
            '0x0000000000000000000000001234567890abcdef1234567890abcdef12345678',
          ];

          expect(aaveV3Encode.collateralSwitchGeneric(
            strategyId, fromAsset, 256, toAsset, 65535, marketAddr, amountToSwitch, user,
            toAsset, fromAsset, 0.00001, state,
          )).to.eql([strategyId, false, [expectedTrigger], expectedSubData]);
        });
      });
    });

    describe('debtSwitch()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          fromAsset: EthereumAddress,
          fromAssetId: number,
          toAsset: EthereumAddress,
          toAssetId: number,
          marketAddr: EthereumAddress,
          amountToSwitch: string,
          user: EthereumAddress,
          baseTokenAddress: EthereumAddress,
          quoteTokenAddress: EthereumAddress,
          price: number,
          state: RatioState,
        ]
      ]> = [
        // USDC -> DAI, price 100000, state UNDER
        [
          [
            Strategies.MainnetIds.AAVE_V3_DEBT_SWITCH,
            false,
            ['0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb480000000000000000000000006b175474e89094c44da98b954eedeac495271d0f000000000000000000000000000000000000000000000000000009184e72a0000000000000000000000000000000000000000000000000000000000000000001'],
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
          [
            Strategies.MainnetIds.AAVE_V3_DEBT_SWITCH,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            3,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            '10000000000000000000', // 10 tokens
            web3Utils.toChecksumAddress('0xDd6ecD6c9b9F7e29E0f14bb9D5F0D0A3C6cB6c6A'),
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            100000,
            RatioState.UNDER,
          ]
        ],
        // DAI -> USDC (MaxUint256), price 1, state OVER
        [
          [
            Strategies.MainnetIds.AAVE_V3_DEBT_SWITCH,
            false,
            ['0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb480000000000000000000000000000000000000000000000000000000005f5e1000000000000000000000000000000000000000000000000000000000000000000'],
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
          [
            Strategies.MainnetIds.AAVE_V3_DEBT_SWITCH,
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            3,
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            web3Utils.toChecksumAddress('0x87870Bca3F3fD6335C3F4ce8392D69d0B4161d39'),
            MAXUINT, // MaxUint256
            web3Utils.toChecksumAddress('0xDd6ecD6c9b9F7e29E0f14bb9D5F0D0A3C6cB6c6A'),
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1,
            RatioState.OVER,
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV3Encode.debtSwitch(...actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing strategySubService.compoundV3Encode', () => {
    describe('leverageManagementOnPrice()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [strategyOrBundleId: number, market: EthereumAddress, collToken: EthereumAddress, baseToken: EthereumAddress, targetRatio: number, price: number, priceState: RatioState, ratioState: RatioState, user: EthereumAddress]
      ]> = [
        [
          [
            Bundles.MainnetIds.COMP_V3_SW_REPAY_ON_PRICE,
            true,
            ['0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000009a959b9ee2847a66a5a3d43fd1ec38a4f07775030000000000000000000000000000000000000000000000000000002e90edd0000000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000009a959b9ee2847a66a5a3d43fd1ec38a4f0777503',
            ],
          ],
          [
            Bundles.MainnetIds.COMP_V3_SW_REPAY_ON_PRICE,
            web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            200,
            2000,
            RatioState.UNDER,
            RatioState.UNDER,
            web3Utils.toChecksumAddress('0x9a959B9ee2847a66A5A3d43Fd1Ec38a4f0777503'),
          ],
        ],
        [
          [
            Bundles.MainnetIds.COMP_V3_SW_BOOST_ON_PRICE,
            true,
            ['0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000009a959b9ee2847a66a5a3d43fd1ec38a4f077750300000000000000000000000000000000000000000000000000000045d964b8000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000001a5e27eef13e0000',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000009a959b9ee2847a66a5a3d43fd1ec38a4f0777503',
            ],
          ],
          [
            Bundles.MainnetIds.COMP_V3_SW_BOOST_ON_PRICE,
            web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            190,
            3000,
            RatioState.OVER,
            RatioState.OVER,
            web3Utils.toChecksumAddress('0x9a959B9ee2847a66A5A3d43Fd1Ec38a4f0777503'),
          ],
        ]
      ];
      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(compoundV3Encode.leverageManagementOnPrice(...actual)).to.eql(expected);
        });
      });
    });
    describe('closeOnPrice()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [strategyOrBundleId: number, market: EthereumAddress, collToken: EthereumAddress, baseToken: EthereumAddress, stopLossPrice: number, stopLossType: CloseToAssetType, takeProfitPrice: number, takeProfitType: CloseToAssetType, user: EthereumAddress]
      ]> = [
        [
          [
            Bundles.MainnetIds.COMP_V3_SW_CLOSE,
            true,
            ['0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc200000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000005d21dba000'],
            [
              '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000006',
              '0x0000000000000000000000009a959b9ee2847a66a5a3d43fd1ec38a4f0777503',
            ],
          ],
          [
            Bundles.MainnetIds.COMP_V3_SW_CLOSE,
            web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            1500,
            CloseToAssetType.DEBT,
            4000,
            CloseToAssetType.DEBT,
            web3Utils.toChecksumAddress('0x9a959B9ee2847a66A5A3d43Fd1Ec38a4f0777503'),
          ],
        ],
        [
          [
            Bundles.MainnetIds.COMP_V3_EOA_CLOSE,
            true,
            ['0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000746a528800'],
            [
              '0x000000000000000000000000c3d688b66703497daa19211eedff47f25384cdc3',
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000009a959b9ee2847a66a5a3d43fd1ec38a4f0777503',
            ],
          ],
          [
            Bundles.MainnetIds.COMP_V3_EOA_CLOSE,
            web3Utils.toChecksumAddress('0xc3d688B66703497DAA19211EEdff47f25384cdc3'),
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
            0,
            CloseToAssetType.DEBT,
            5000,
            CloseToAssetType.COLLATERAL,
            web3Utils.toChecksumAddress('0x9a959B9ee2847a66A5A3d43Fd1Ec38a4f0777503'),
          ],
        ]
      ];
      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(compoundV3Encode.closeOnPrice(...actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing strategySubService.exchangeEncode', () => {
    describe('dca()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [fromToken: EthereumAddress, toToken: EthereumAddress, amount: string, timestamp: number, interval: number, network: ChainId],
      ]> = [
        [
          [
            Strategies.ArbitrumIds.EXCHANGE_DCA,
            false,
            ['0x0000000000000000000000000000000000000000000000000000018b23bd88cd000000000000000000000000000000000000000000000000000000000012d068'],
            [
              '0x000000000000000000000000da10009cbd5d07dd0cecc66161fc93d7c9000da1', '0x000000000000000000000000af88d065e77c8cc2239327c5edb3a432268e5831',
              '0x0000000000000000000000000000000000000000000000000000000000038270', '0x000000000000000000000000000000000000000000000000000000000012d068'
            ],
          ],
          [getAssetInfo('DAI', ChainId.Arbitrum).address, getAssetInfo('USDC', ChainId.Arbitrum).address, '230000', 1697111705805, 1233000, ChainId.Arbitrum]
        ],
        [
          [
            Strategies.MainnetIds.EXCHANGE_DCA,
            false,
            ['0x0000000000000000000000000000000000000000000000000000018b23bd88cd0000000000000000000000000000000000000000000000000000000000067458'],
            [
              '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599', '0x000000000000000000000000eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
              '0x0000000000000000000000000000000000000000000000000000000000000015', '0x0000000000000000000000000000000000000000000000000000000000067458',
            ],
          ],
          [getAssetInfo('WBTC').address, getAssetInfo('ETH').address, '21', 1697111705805, 423000, ChainId.Ethereum]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(exchangeEncode.dca(...actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing strategySubService.crvUSDEncode', () => {
    describe('leverageManagement()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [owner: EthereumAddress, controllerAddr: EthereumAddress, ratioState: RatioState, targetRatio: number, triggerRatio: number, collTokenAddr: EthereumAddress, crvUSDAddr: EthereumAddress],
      ]> = [
        [
          [
            Bundles.MainnetIds.CRVUSD_REPAY,
            true,
            [
              '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d4219635000000000000000000000000000000000000000000000000136dcc951d8c00000000000000000000000000000000000000000000000000000000000000000001',
            ],
            [
              '0x000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d4219635',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000001a5e27eef13e0000',
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x000000000000000000000000f939e0a03fb07f59a73314e73794be0e57ac1b4e',
            ],
          ],
          [
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            web3Utils.toChecksumAddress('0xa920de414ea4ab66b97da1bfe9e6eca7d4219635'),
            RatioState.UNDER,
            190,
            140,
            '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
            '0xf939E0A03FB07F59A73314E73794Be0E57ac1b4E',
          ]
        ],
        [
          [
            Bundles.MainnetIds.CRVUSD_BOOST,
            true,
            [
              '0x0000000000000000000000000043d218133afab8f2b829b106633e434ad94e2c000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d42196350000000000000000000000000000000000000000000000001bc16d674ec800000000000000000000000000000000000000000000000000000000000000000000'
            ],
            [
              '0x000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d4219635',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x00000000000000000000000000000000000000000000000016345785d8a00000',
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x000000000000000000000000f939e0a03fb07f59a73314e73794be0e57ac1b4e',
            ],
          ],
          [
            web3Utils.toChecksumAddress('0x0043d218133AFaB8F2B829B106633E434Ad94E2c'),
            web3Utils.toChecksumAddress('0xa920de414ea4ab66b97da1bfe9e6eca7d4219635'),
            RatioState.OVER,
            160,
            200,
            '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
            '0xf939E0A03FB07F59A73314E73794Be0E57ac1b4E',
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(crvUSDEncode.leverageManagement(...actual)).to.eql(expected);
        });
      });
    });
    describe('payback()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [owner: EthereumAddress, addressToPullTokensFrom: EthereumAddress, positionOwner: EthereumAddress, paybackAmount: string, crvUSDAddr: EthereumAddress, controllerAddr: EthereumAddress, minHealthRatio: number],
      ]> = [
        [
          [
            Strategies.MainnetIds.CURVEUSD_PAYBACK,
            false,
            [
              '0x0000000000000000000000007a2af22ba3276108cd331c8985ef9528e10a871a000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d421963500000000000000000000000000000000000000000000000002c68af0bb140000',
            ],
            [
              '0x000000000000000000000000a920de414ea4ab66b97da1bfe9e6eca7d4219635',
              '0x000000000000000000000000dc0ad7a48088f1aa55d26f8b36f7c1e827ddd280',
              '0x000000000000000000000000dc0ad7a48088f1aa55d26f8b36f7c1e827ddd280',
              '0x00000000000000000000000000000000000000000000043c33c1937564800000',
              '0x000000000000000000000000f939e0a03fb07f59a73314e73794be0e57ac1b4e'
            ],
          ],
          [
            web3Utils.toChecksumAddress('0x7a2af22ba3276108cd331c8985ef9528e10a871a'),
            web3Utils.toChecksumAddress('0xDc0Ad7a48088f1AA55d26f8b36F7C1E827DdD280'),
            web3Utils.toChecksumAddress('0xDc0Ad7a48088f1AA55d26f8b36F7C1E827DdD280'),
            '20000',
            '0xf939E0A03FB07F59A73314E73794Be0E57ac1b4E',
            web3Utils.toChecksumAddress('0xA920De414eA4Ab66b97dA1bFE9e6EcA7d4219635'),
            20,
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(crvUSDEncode.payback(...actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing strategySubService.morphoBlueEncode', () => {
    describe('leverageManagement()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          marketId: string,
          loanToken: EthereumAddress,
          collToken: EthereumAddress,
          oracle: EthereumAddress,
          irm: EthereumAddress,
          lltv: string,
          ratioState: RatioState,
          targetRatio: number,
          triggerRatio: number,
          user: EthereumAddress,
          isEoa: boolean,
          network: ChainId
        ],
      ]> = [
        [
          [
            Bundles.MainnetIds.MORPHO_BLUE_REPAY,
            true,
            [
              '0xc54d7acf14de29e0e5527cabd7a576506870346a78a11a6762e2cca66322ec410000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c00000000000000000000000000000000000000000000000010a741a4627800000000000000000000000000000000000000000000000000000000000000000001',
            ],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
              '0x0000000000000000000000002a01eb9496094da03c4e364def50f5ad1280ad72',
              '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
              '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x000000000000000000000000000000000000000000000000136dcc951d8c0000',
              '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            '0xc54d7acf14de29e0e5527cabd7a576506870346a78a11a6762e2cca66322ec41',
            web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
            web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'),
            web3Utils.toChecksumAddress('0x2a01eb9496094da03c4e364def50f5ad1280ad72'),
            web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'),
            '945000000000000000',
            RatioState.UNDER,
            140,
            120,
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            false,
            ChainId.Ethereum,
          ]
        ],
        [
          [
            Bundles.MainnetIds.MORPHO_BLUE_BOOST,
            true,
            [
              '0xc54d7acf14de29e0e5527cabd7a576506870346a78a11a6762e2cca66322ec410000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c0000000000000000000000000000000000000000000000001bc16d674ec800000000000000000000000000000000000000000000000000000000000000000000'
            ],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
              '0x0000000000000000000000002a01eb9496094da03c4e364def50f5ad1280ad72',
              '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
              '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x00000000000000000000000000000000000000000000000016345785d8a00000',
              '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            '0xc54d7acf14de29e0e5527cabd7a576506870346a78a11a6762e2cca66322ec41',
            web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
            web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'),
            web3Utils.toChecksumAddress('0x2a01eb9496094da03c4e364def50f5ad1280ad72'),
            web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'),
            '945000000000000000',
            RatioState.OVER,
            160,
            200,
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            false,
            ChainId.Ethereum,
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(morphoBlueEncode.leverageManagement(...actual)).to.eql(expected);
        });
      });
    });

    describe('leverageManagementOnPrice()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          isBundle: boolean,
          loanToken: EthereumAddress,
          collToken: EthereumAddress,
          oracle: EthereumAddress,
          irm: EthereumAddress,
          lltv: string,
          user: EthereumAddress,
          targetRatio: number,
          price: number,
          priceState: RatioState,
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.MORPHO_BLUE_REPAY_ON_PRICE,
            true,
            ['0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000000000000000000000000000000000003a352944000000000000000000000000000000000000000000000000000000000000000001'],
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
            Bundles.MainnetIds.MORPHO_BLUE_REPAY_ON_PRICE,
            true,
            web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
            web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'),
            web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            '945000000000000000',
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            200,
            2500,
            RatioState.UNDER,
          ],
        ],
        [
          [
            Bundles.MainnetIds.MORPHO_BLUE_BOOST_ON_PRICE,
            true,
            ['0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000000000000000000000000000000000005d21dba0000000000000000000000000000000000000000000000000000000000000000000'],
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
          [
            Bundles.MainnetIds.MORPHO_BLUE_BOOST_ON_PRICE,
            true,
            web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
            web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'),
            web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            '945000000000000000',
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            160,
            4000,
            RatioState.OVER,
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(morphoBlueEncode.leverageManagementOnPrice(...actual)).to.eql(expected);
        });
      });
    });

    describe('leverageManagementOnPriceGeneric()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          loanToken: EthereumAddress,
          collToken: EthereumAddress,
          oracle: EthereumAddress,
          irm: EthereumAddress,
          lltv: string,
          user: EthereumAddress,
          targetRatio: number,
          price: number,
          priceState: RatioState,
          isBoost: boolean,
          isEOA: boolean,
          network: ChainId,
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.MORPHO_BLUE_REPAY_ON_PRICE,
            true,
            ['0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000000000000000000000000000000000003a352944000000000000000000000000000000000000000000000000000000000000000001'],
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
            web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
            web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'),
            web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            '945000000000000000',
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            200,
            2500,
            RatioState.UNDER,
            false,
            false,
            ChainId.Ethereum,
          ],
        ],
        [
          [
            Bundles.MainnetIds.MORPHO_BLUE_BOOST_ON_PRICE,
            true,
            ['0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc20000000000000000000000000000000000000000000000000000005d21dba0000000000000000000000000000000000000000000000000000000000000000000'],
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
          [
            web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
            web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'),
            web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            '945000000000000000',
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            160,
            4000,
            RatioState.OVER,
            true,
            false,
            ChainId.Ethereum,
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(morphoBlueEncode.leverageManagementOnPriceGeneric(...actual)).to.eql(expected);
        });
      });
    });

    describe('closeOnPrice()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          loanToken: EthereumAddress,
          collToken: EthereumAddress,
          oracle: EthereumAddress,
          irm: EthereumAddress,
          lltv: string,
          user: EthereumAddress,
          stopLossPrice: number,
          stopLossType: CloseToAssetType,
          takeProfitPrice: number,
          takeProfitType: CloseToAssetType,
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.MORPHO_BLUE_CLOSE,
            true,
             ['0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc200000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000005d21dba000'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
              '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
              '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
              '0x0000000000000000000000000000000000000000000000000000000000000005',
            ],
          ],
          [
            Bundles.MainnetIds.MORPHO_BLUE_CLOSE,
            web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
            web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'),
            web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            '945000000000000000',
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            1500,
            CloseToAssetType.DEBT,
            4000,
            CloseToAssetType.COLLATERAL,
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(morphoBlueEncode.closeOnPrice(...actual)).to.eql(expected);
        });
      });
    });

    describe('closeOnPriceGeneric()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          loanToken: EthereumAddress,
          collToken: EthereumAddress,
          oracle: EthereumAddress,
          irm: EthereumAddress,
          lltv: string,
          user: EthereumAddress,
          stopLossPrice: number,
          stopLossType: CloseToAssetType,
          takeProfitPrice: number,
          takeProfitType: CloseToAssetType,
          isEOA: boolean,
          network: ChainId,
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.MORPHO_BLUE_CLOSE,
            true,
             ['0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc200000000000000000000000000000000000000000000000000000022ecb25c000000000000000000000000000000000000000000000000000000005d21dba000'],
            [
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000007f39c581f595b53c5cb19bd0b3f8da6c935e2ca0',
              '0x000000000000000000000000870ac11d48b15db9a138cf899d20f13f79ba00bc',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000000000000000000000000000000d1d507e40be8000',
              '0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c',
              '0x0000000000000000000000000000000000000000000000000000000000000005',
            ],
          ],
          [
            web3Utils.toChecksumAddress('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'),
            web3Utils.toChecksumAddress('0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0'),
            web3Utils.toChecksumAddress('0x870aC11D48B15DB9a138Cf899d20F13F79Ba00BC'),
            web3Utils.toChecksumAddress('0x0000000000000000000000000000000000000000'),
            '945000000000000000',
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            1500,
            CloseToAssetType.DEBT,
            4000,
            CloseToAssetType.COLLATERAL,
            false,
            ChainId.Ethereum,
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(morphoBlueEncode.closeOnPriceGeneric(...actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing strategySubService.sparkEncode', () => {
    describe('leverageManagementOnPrice()', () => {
      const examples: Array<[[StrategyOrBundleIds, boolean, TriggerData, SubData], 
      [
        strategyOrBundleId: number, 
        isBundle: boolean, 
        triggerData: { baseTokenAddr: EthereumAddress, quoteTokenAddr: EthereumAddress, price: number, ratioState: RatioState }, 
        subData: { collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, marketAddr: EthereumAddress, targetRatio: number }
      ]]> = [
        [
          [
            Bundles.MainnetIds.SPARK_REPAY_ON_PRICE,
            true,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb480000000000000000000000000000000000000000000000000000003a352944000000000000000000000000000000000000000000000000000000000000000001'],
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
             '0x0000000000000000000000000000000000000000000000000000000000000000',
             '0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
             '0x0000000000000000000000000000000000000000000000000000000000000001',
             '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
             '0x0000000000000000000000000000000000000000000000001bc16d674ec80000',
             '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            59,
            true,
            {
              baseTokenAddr: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
              quoteTokenAddr: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
              price: 2500,
              ratioState: RatioState.UNDER,
            },
            {
              collAsset: web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
              collAssetId: 0,
              debtAsset: web3Utils.toChecksumAddress(getAssetInfo('USDC', ChainId.Ethereum).address),
              debtAssetId: 1,
              marketAddr: web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
              targetRatio: 200,
            },
          ]
        ],
        [
          [
            Bundles.MainnetIds.SPARK_BOOST_ON_PRICE,
            true,
            ['0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c5990000000000000000000000006b175474e89094c44da98b954eedeac495271d0f00000000000000000000000000000000000000000000000000000417bce6c8000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
              '0x0000000000000000000000000000000000000000000000000000000000000002',
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
              '0x0000000000000000000000000000000000000000000000000000000000000004',
              '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
              '0x00000000000000000000000000000000000000000000000022b1c8c1227a0000',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ]
          ],
          [
            60,
            true,
            {
              baseTokenAddr: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
              quoteTokenAddr: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
              price: 45000,
              ratioState: RatioState.OVER,
            },
            {
              collAsset: web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
              collAssetId: 2,
              debtAsset: web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
              debtAssetId: 4,
              marketAddr: web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
              targetRatio: 250,
            },
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(sparkEncode.leverageManagementOnPrice(...actual)).to.eql(expected);
        });
      });
    });

    describe('leverageManagementGeneric()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          market: EthereumAddress,
          user: EthereumAddress,
          ratioState: RatioState,
          targetRatio: number,
          triggerRatio: number,
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.SPARK_EOA_REPAY,
            true,
            ['0x000000000000000000000000123456789012345678901234567890123456789000000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee000000000000000000000000000000000000000000000000136dcc951d8c00000000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x00000000000000000000000000000000000000000000000018fae27693b40000',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
            ],
          ],
          [
            Bundles.MainnetIds.SPARK_EOA_REPAY,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            RatioState.UNDER,
            180,
            140,
          ],
        ],
        [
          [
            Bundles.MainnetIds.SPARK_EOA_BOOST,
            true,
            ['0x000000000000000000000000123456789012345678901234567890123456789000000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee0000000000000000000000000000000000000000000000001bc16d674ec800000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x00000000000000000000000000000000000000000000000016345785d8a00000',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
            ],
          ],
          [
            Bundles.MainnetIds.SPARK_EOA_BOOST,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            RatioState.OVER,
            160,
            200,
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(sparkEncode.leverageManagementGeneric(...actual)).to.eql(expected);
        });
      });
    });

    describe('liquidationProtection()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          market: EthereumAddress,
          user: EthereumAddress,
          ratioState: RatioState,
          targetRatio: number,
          triggerRatio: number,
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.SPARK_SW_LIQUIDATION_PROTECTION,
            true,
            ['0x000000000000000000000000123456789012345678901234567890123456789000000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee000000000000000000000000000000000000000000000000136dcc951d8c00000000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x00000000000000000000000000000000000000000000000018fae27693b40000',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.SPARK_SW_LIQUIDATION_PROTECTION,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            RatioState.UNDER,
            180,
            140,
          ],
        ],
        [
          [
            Bundles.MainnetIds.SPARK_SW_LIQUIDATION_PROTECTION,
            true,
            ['0x000000000000000000000000123456789012345678901234567890123456789000000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee0000000000000000000000000000000000000000000000001bc16d674ec800000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x00000000000000000000000000000000000000000000000016345785d8a00000',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Bundles.MainnetIds.SPARK_SW_LIQUIDATION_PROTECTION,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            RatioState.OVER,
            160,
            200,
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(sparkEncode.liquidationProtection(...actual)).to.eql(expected);
        });
      });
    });

    describe('liquidationProtectionGeneric()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          market: EthereumAddress,
          user: EthereumAddress,
          ratioState: RatioState,
          targetRatio: number,
          triggerRatio: number,
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.SPARK_EOA_LIQUIDATION_PROTECTION,
            true,
            ['0x000000000000000000000000123456789012345678901234567890123456789000000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee000000000000000000000000000000000000000000000000136dcc951d8c00000000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x00000000000000000000000000000000000000000000000018fae27693b40000',
              '0x0000000000000000000000000000000000000000000000000000000000000001',
              '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
            ],
          ],
          [
            Bundles.MainnetIds.SPARK_EOA_LIQUIDATION_PROTECTION,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            RatioState.UNDER,
            180,
            140,
          ],
        ],
        [
          [
            Bundles.MainnetIds.SPARK_EOA_LIQUIDATION_PROTECTION,
            true,
            ['0x000000000000000000000000123456789012345678901234567890123456789000000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee0000000000000000000000000000000000000000000000001bc16d674ec800000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x00000000000000000000000000000000000000000000000016345785d8a00000',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
            ],
          ],
          [
            Bundles.MainnetIds.SPARK_EOA_LIQUIDATION_PROTECTION,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            RatioState.OVER,
            160,
            200,
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(sparkEncode.liquidationProtectionGeneric(...actual)).to.eql(expected);
        });
      });
    });

    describe('leverageManagementOnPriceGeneric()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          price: number,
          ratioState: RatioState,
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
            Bundles.MainnetIds.SPARK_EOA_REPAY_ON_PRICE,
            true,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb480000000000000000000000000000000000000000000000000000003a352944000000000000000000000000000000000000000000000000000000000000000001'],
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
            Bundles.MainnetIds.SPARK_EOA_REPAY_ON_PRICE,
            2500,
            RatioState.UNDER,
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
            Bundles.MainnetIds.SPARK_EOA_BOOST_ON_PRICE,
            true,
            ['0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c5990000000000000000000000006b175474e89094c44da98b954eedeac495271d0f00000000000000000000000000000000000000000000000000000417bce6c8000000000000000000000000000000000000000000000000000000000000000000'],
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
          [
            Bundles.MainnetIds.SPARK_EOA_BOOST_ON_PRICE,
            45000,
            RatioState.OVER,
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
          expect(sparkEncode.leverageManagementOnPriceGeneric(...actual)).to.eql(expected);
        });
      });
    });

    describe('closeOnPrice()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          marketAddr: EthereumAddress,
          user: EthereumAddress,
          stopLossPrice: number,
          stopLossType: CloseToAssetType,
          takeProfitPrice: number,
          takeProfitType: CloseToAssetType,
        ]
      ] > = 
      [
        [
          [
            Bundles.MainnetIds.SPARK_CLOSE,
            true,
            ['0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c5990000000000000000000000006b175474e89094c44da98b954eedeac495271d0f000000000000000000000000000000000000000000000000000003a35294400000000000000000000000000000000000000000000000000000000574fbde6000'],
            [
              '0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c599',
              '0x0000000000000000000000000000000000000000000000000000000000000002',
              '0x0000000000000000000000006b175474e89094c44da98b954eedeac495271d0f',
              '0x0000000000000000000000000000000000000000000000000000000000000004',
              '0x0000000000000000000000000000000000000000000000000000000000000005',
              '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
              '0x0000000000000000000000001234567890123456789012345678901234567890',
            ]
          ],
          [
            57,
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            4,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            40000,
            CloseToAssetType.DEBT,
            60000,
            CloseToAssetType.COLLATERAL,
          ]
        ],
      ]

      examples.forEach(([expected, actual]) => {
        it(`Given ${actual} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(sparkEncode.closeOnPriceGeneric(...actual)).to.eql(expected);
        });
      });
    });

    describe('closeOnPriceGeneric()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          collAsset: EthereumAddress,
          collAssetId: number,
          debtAsset: EthereumAddress,
          debtAssetId: number,
          marketAddr: EthereumAddress,
          user: EthereumAddress,
          stopLossPrice: number,
          stopLossType: CloseToAssetType,
          takeProfitPrice: number,
          takeProfitType: CloseToAssetType,
        ]
      ]> = [
        [
          [
            Bundles.MainnetIds.SPARK_EOA_CLOSE,
            true,
            ['0x0000000000000000000000002260fac5e5542a773aa44fbcfedf7c193bc2c5990000000000000000000000006b175474e89094c44da98b954eedeac495271d0f000000000000000000000000000000000000000000000000000003a35294400000000000000000000000000000000000000000000000000000000574fbde6000'],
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
          [
            Bundles.MainnetIds.SPARK_EOA_CLOSE,
            web3Utils.toChecksumAddress(getAssetInfo('WBTC', ChainId.Ethereum).address),
            2,
            web3Utils.toChecksumAddress(getAssetInfo('DAI', ChainId.Ethereum).address),
            4,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            40000,
            CloseToAssetType.DEBT,
            60000,
            CloseToAssetType.COLLATERAL,
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(sparkEncode.closeOnPriceGeneric(...actual)).to.eql(expected);
        });
      });
    });

    describe('collateralSwitch()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          fromAsset: EthereumAddress,
          fromAssetId: number,
          toAsset: EthereumAddress,
          toAssetId: number,
          marketAddr: EthereumAddress,
          amountToSwitch: string,
          baseTokenAddress: EthereumAddress,
          quoteTokenAddress: EthereumAddress,
          price: number,
          state: RatioState,
        ]
      ]> = [
        // WETH -> cbBTC, price 0.025 WETH/cbBTC, state UNDER
        [
          [
            Strategies.MainnetIds.SPARK_COLLATERAL_SWITCH,
            false,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf00000000000000000000000000000000000000000000000000000000002625a00000000000000000000000000000000000000000000000000000000000000001'],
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
          [
            Strategies.MainnetIds.SPARK_COLLATERAL_SWITCH,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            7,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            '10000000000000000000', // 10 WETH
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            0.025,
            RatioState.UNDER,
          ]
        ],
        // cbBTC -> WETH, price 25 cbBTC/WETH, state UNDER
        [
          [
            Strategies.MainnetIds.SPARK_COLLATERAL_SWITCH,
            false,
            ['0x000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000000000000000000000000000000000009502f9000000000000000000000000000000000000000000000000000000000000000001'],
            [
              '0x000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf',
              '0x0000000000000000000000000000000000000000000000000000000000000007',
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
              '0x0000000000000000000000000000000000000000000000000000000005f5e100',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Strategies.MainnetIds.SPARK_COLLATERAL_SWITCH,
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            7,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            '100000000', // 1 cbBTC (8 decimals)
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            25,
            RatioState.UNDER,
          ]
        ],
        // cbBTC -> WETH, price 40 cbBTC/WETH, state OVER
        [
          [
            Strategies.MainnetIds.SPARK_COLLATERAL_SWITCH,
            false,
            ['0x000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc200000000000000000000000000000000000000000000000000000000ee6b28000000000000000000000000000000000000000000000000000000000000000000'],
            [
              '0x000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf',
              '0x0000000000000000000000000000000000000000000000000000000000000007',
              '0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
              '0x00000000000000000000000002c3ea4e34c0cbd694d2adfa2c690eecbc1793ee',
              '0x0000000000000000000000000000000000000000000000000000000005f5e100',
              '0x0000000000000000000000000000000000000000000000000000000000000000',
            ],
          ],
          [
            Strategies.MainnetIds.SPARK_COLLATERAL_SWITCH,
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            7,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            '100000000', // 1 cbBTC (8 decimals)
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            40,
            RatioState.OVER,
          ]
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(sparkEncode.collateralSwitch(...actual)).to.eql(expected);
        });
      });
    });

    describe('collateralSwitchGeneric()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number,
          fromAsset: EthereumAddress,
          fromAssetId: number,
          toAsset: EthereumAddress,
          toAssetId: number,
          marketAddr: EthereumAddress,
          amountToSwitch: string,
          user: EthereumAddress,
          baseTokenAddress: EthereumAddress,
          quoteTokenAddress: EthereumAddress,
          price: number,
          state: RatioState,
        ]
      ]> = [
        [
          [
            Strategies.MainnetIds.SPARK_GENERIC_FL_COLLATERAL_SWITCH,
            false,
            ['0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2000000000000000000000000cbb7c0000ab88b473b1f5afd9ef808440eed33bf00000000000000000000000000000000000000000000000000000000002625a00000000000000000000000000000000000000000000000000000000000000001'],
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
          [
            Strategies.MainnetIds.SPARK_GENERIC_FL_COLLATERAL_SWITCH,
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            0,
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            7,
            web3Utils.toChecksumAddress('0x02C3eA4e34C0cBd694D2adFa2c690EECbC1793eE'),
            '10000000000000000000',
            web3Utils.toChecksumAddress('0x1234567890123456789012345678901234567890'),
            web3Utils.toChecksumAddress(getAssetInfo('WETH', ChainId.Ethereum).address),
            web3Utils.toChecksumAddress(getAssetInfo('cbBTC', ChainId.Ethereum).address),
            0.025,
            RatioState.UNDER,
          ],
        ],
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(sparkEncode.collateralSwitchGeneric(...actual)).to.eql(expected);
        });
      });
    });
  });

  describe('When testing strategySubService.aaveV4Encode', () => {
    describe('leverageManagement()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number, owner: EthereumAddress, spoke: EthereumAddress, ratioState: RatioState, targetRatio: number, triggerRatio: number
        ]
      ]> = [
        [
          [1,true,["0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e00000000000000000000000000000000000000000000000010a741a4627800000000000000000000000000000000000000000000000000000000000000000001"],["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x0000000000000000000000000000000000000000000000000000000000000001","0x00000000000000000000000000000000000000000000000014d1120d7b160000","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"]],
          [
            1,
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            RatioState.UNDER,
            150,
            120,
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV4Encode.leverageManagement(...actual)).to.eql(expected);
        });
      });
    });

    describe('leverageManagementOnPrice()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number, owner: EthereumAddress, spoke: EthereumAddress, collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, targetRatio: number, price: string, priceState: RatioState, ratioState: RatioState
        ]
      ]> = [
        [
          [2,true,["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000005150ae84a8cdf000000000000000000000000000000000000000000000000000000000000000000000"],["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2","0x000000000000000000000000000000000000000000000000000000000000000a","0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48","0x0000000000000000000000000000000000000000000000000000000000000014","0x0000000000000000000000000000000000000000000000000000000000000000","0x00000000000000000000000000000000000000000000000016345785d8a00000","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"]],
          [
            2,
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            10,
            web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            20,
            160,
            '1500',
            RatioState.OVER, // priceState - goes to trigger
            RatioState.OVER, // ratioState - UNDER for repay, OVER for boost
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV4Encode.leverageManagementOnPrice(...actual)).to.eql(expected);
        });
      });
    });

    describe('closeOnPrice()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number, owner: EthereumAddress, spoke: EthereumAddress, collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, stopLossPrice: string, stopLossType: CloseToAssetType, takeProfitPrice: string, takeProfitType: CloseToAssetType
        ]
      ]> = [
        [
          [3,true,["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000004be4e7267b6ae000000000000000000000000000000000000000000000000000000000000000000000"],["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2","0x000000000000000000000000000000000000000000000000000000000000000a","0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48","0x0000000000000000000000000000000000000000000000000000000000000014","0x0000000000000000000000000000000000000000000000000000000000000003","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"]],
          [
            3,
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            10,
            web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            20,
            '1400',
            CloseToAssetType.DEBT,
            '0',
            CloseToAssetType.COLLATERAL
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV4Encode.closeOnPrice(...actual)).to.eql(expected);
        });
      });
    });

    describe('collateralSwitch()', () => {
      const examples: Array<[
        [StrategyOrBundleIds, boolean, TriggerData, SubData],
        [
          strategyOrBundleId: number, owner: EthereumAddress, spoke: EthereumAddress, fromAsset: EthereumAddress, fromAssetId: number, toAsset: EthereumAddress, toAssetId: number, amountToSwitch: string, price: string, ratioState: RatioState
        ]
      ]> = [
        [
          [4,false,["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000001400000000000000000000000000000000000000000000005150ae84a8cdf000000000000000000000000000000000000000000000000000000000000000000001"],["0x0000000000000000000000002f39d218133afab8f2b819b1066c7e434ad94e9e","0x0000000000000000000000001031d218133afab8c2b819b1366c7e434ad91e9c","0x000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2","0x000000000000000000000000000000000000000000000000000000000000000a","0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48","0x0000000000000000000000000000000000000000000000000000000000000014","0x0000000000000000000000000000000000000000000000000de0b6b3a7640000","0x0000000000000000000000000000000000000000000000000000000000000000","0x0000000000000000000000000000000000000000000000000000000000000000"]],
          [
            4,
            web3Utils.toChecksumAddress('0x1031d218133AFaB8c2B819B1366c7E434Ad91E9c'),
            web3Utils.toChecksumAddress('0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e'),
            web3Utils.toChecksumAddress('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'),
            10,
            web3Utils.toChecksumAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'),
            20,
            '1000000000000000000',
            '1500',
            RatioState.UNDER,
          ]
        ]
      ];

      examples.forEach(([expected, actual]) => {
        it(`Given ${JSON.stringify(actual)} should return expected value: ${JSON.stringify(expected)}`, () => {
          expect(aaveV4Encode.collateralSwitch(...actual)).to.eql(expected);
        });
      });
    });
  });
});
