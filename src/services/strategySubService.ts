import { getAssetInfo } from '@defisaver/tokens';
import Dec from 'decimal.js';

import { STRATEGY_IDS } from '../constants';
import {
  Bundles,
  ChainId,
  CloseToAssetType,
  RatioState,
  Strategies,
} from '../types/enums';
import type { EthereumAddress, StrategyOrBundleIds } from '../types';

import type { OrderType } from '../types/enums';

import * as subDataService from './subDataService';
import * as triggerService from './triggerService';
import {
  compareAddresses,
  getCloseStrategyType,
  requireAddress,
  requireAddresses,
} from './utils';

export const makerEncode = {
  repayFromSavings(
    bundleId: StrategyOrBundleIds,
    vaultId: number,
    triggerRepayRatio: number,
    targetRepayRatio: number,
    isBundle: boolean = true,
    chainId: ChainId = ChainId.Ethereum,
    daiAddr?: EthereumAddress,
    mcdCdpManagerAddr?: EthereumAddress,
  ) {
    const subData = subDataService.makerRepayFromSavingsSubData.encode(vaultId, targetRepayRatio, chainId, daiAddr, mcdCdpManagerAddr);
    const triggerData = triggerService.makerRatioTrigger.encode(vaultId, triggerRepayRatio, RatioState.UNDER);

    return [bundleId, isBundle, triggerData, subData];
  },
  closeOnPrice(
    vaultId: number,
    ratioState: RatioState,
    price: string,
    closeToAssetAddr: EthereumAddress,
    chainlinkCollAddress: EthereumAddress,
    chainId: ChainId = ChainId.Ethereum,
    daiAddr?: EthereumAddress,
    mcdCdpManagerAddr?: EthereumAddress,
  ) {
    requireAddresses([closeToAssetAddr, chainlinkCollAddress]);

    const subData = subDataService.makerCloseSubData.encode(vaultId, closeToAssetAddr, chainId, daiAddr, mcdCdpManagerAddr);
    const triggerData = triggerService.chainlinkPriceTrigger.encode(chainlinkCollAddress, price, ratioState);

    const strategyOrBundleId = compareAddresses(closeToAssetAddr, getAssetInfo('DAI', chainId).address)
      ? Strategies.MainnetIds.MAKER_CLOSE_ON_PRICE_TO_DAI
      : Strategies.MainnetIds.MAKER_CLOSE_ON_PRICE_TO_COLL;

    const isBundle = false;

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  trailingStop(
    vaultId: number,
    triggerPercentage: number,
    closeToAssetAddr: EthereumAddress,
    chainlinkCollAddress: EthereumAddress,
    roundId: number,
    chainId: ChainId = ChainId.Ethereum,
    daiAddr?: EthereumAddress,
    mcdCdpManagerAddr?: EthereumAddress,
  ) {
    requireAddresses([closeToAssetAddr, chainlinkCollAddress]);

    const subData = subDataService.makerCloseSubData.encode(vaultId, closeToAssetAddr, chainId, daiAddr, mcdCdpManagerAddr);
    const triggerData = triggerService.trailingStopTrigger.encode(chainlinkCollAddress, triggerPercentage, roundId);

    const strategyOrBundleId = compareAddresses(closeToAssetAddr, getAssetInfo('DAI', chainId).address)
      ? Strategies.MainnetIds.MAKER_TRAILING_STOP_LOSS_TO_DAI
      : Strategies.MainnetIds.MAKER_TRAILING_STOP_LOSS_TO_COLL;

    const isBundle = false;

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  leverageManagement(
    vaultId: number,
    triggerRatio: number,
    targetRatio: number,
    ratioState: RatioState,
    isBoost: boolean,
    daiAddr?: EthereumAddress,
  ) {
    const bundleId = isBoost ? Bundles.MainnetIds.MAKER_BOOST : Bundles.MainnetIds.MAKER_REPAY;

    const triggerData = triggerService.makerRatioTrigger.encode(vaultId, triggerRatio, ratioState);

    const subData = subDataService.makerLeverageManagementSubData.encode(vaultId, targetRatio, daiAddr);

    return [
      bundleId,
      true,
      triggerData,
      subData,
    ];
  },

  liquidationProtection(
    vaultId: number,
    triggerRatio: number,
    targetRatio: number,
    ratioState: RatioState,
    daiAddr?: EthereumAddress,
  ) {
    const bundleId = Bundles.MainnetIds.MAKER_SW_LIQUIDATION_PROTECTION;

    const triggerData = triggerService.makerRatioTrigger.encode(vaultId, triggerRatio, ratioState);
    const subData = subDataService.makerLiquidationProtectionSubData.encode(vaultId, targetRatio, daiAddr);

    return [
      bundleId,
      true,
      triggerData,
      subData,
    ];
  },
};

export const liquityEncode = {
  closeOnPrice(
    priceOverOrUnder: RatioState,
    price: string,
    closeToAssetAddr: EthereumAddress,
    chainlinkCollAddress: EthereumAddress,
    chainId: ChainId = ChainId.Ethereum,
    collAddr?: EthereumAddress,
    debtAddr?: EthereumAddress,
  ) {
    requireAddresses([closeToAssetAddr, chainlinkCollAddress]);

    const subData = subDataService.liquityCloseSubData.encode(closeToAssetAddr, chainId, collAddr, debtAddr);
    const triggerData = triggerService.chainlinkPriceTrigger.encode(chainlinkCollAddress, price, priceOverOrUnder);

    const strategyOrBundleId = Strategies.MainnetIds.LIQUITY_CLOSE_ON_PRICE_TO_COLL;

    const isBundle = false;

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  trailingStop(
    triggerPercentage: number,
    closeToAssetAddr: EthereumAddress,
    chainlinkCollAddress: EthereumAddress,
    roundId: number,
    chainId: ChainId = ChainId.Ethereum,
    collAddr?: EthereumAddress,
    debtAddr?: EthereumAddress,
  ) {
    requireAddresses([closeToAssetAddr, chainlinkCollAddress]);

    const subData = subDataService.liquityCloseSubData.encode(closeToAssetAddr, chainId, collAddr, debtAddr);
    const triggerData = triggerService.trailingStopTrigger.encode(chainlinkCollAddress, triggerPercentage, roundId);

    const strategyOrBundleId = Strategies.MainnetIds.LIQUITY_TRAILING_STOP_LOSS_TO_COLL;

    const isBundle = false;

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  paybackFromChickenBondStrategySub(
    proxyAddress: EthereumAddress,
    ratio: number,
    sourceId: string,
    sourceType: number,
    ratioState: RatioState = RatioState.UNDER,
  ) {
    requireAddress(proxyAddress);
    const subData = subDataService.liquityPaybackUsingChickenBondSubData.encode(sourceId, sourceType);
    const triggerData = triggerService.liquityRatioTrigger.encode(proxyAddress, ratio, ratioState);

    const strategyId = Bundles.MainnetIds.LIQUITY_PAYBACK_USING_CHICKEN_BOND;

    const isBundle = true;

    return [strategyId, isBundle, triggerData, subData];
  },
  leverageManagement(
    strategyOrBundleId: number,
    user: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;

    const subData = subDataService.liquityLeverageManagementSubData.encode(targetRatio, ratioState);
    const triggerData = triggerService.liquityRatioTrigger.encode(user, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  dsrPayback(
    proxyAddress: EthereumAddress,
    triggerRatio: number,
    targetRatio: number,
  ) {
    requireAddress(proxyAddress);
    const subData = subDataService.liquityDsrPaybackSubData.encode(targetRatio);
    const triggerData = triggerService.liquityRatioTrigger.encode(proxyAddress, triggerRatio, RatioState.UNDER);

    const strategyOrBundleId = Strategies.MainnetIds.LIQUITY_DSR_PAYBACK;

    const isBundle = false;

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  dsrSupply(
    proxyAddress: EthereumAddress,
    triggerRatio: number,
    targetRatio: number,
  ) {
    requireAddress(proxyAddress);
    const subData = subDataService.liquityDsrSupplySubData.encode(targetRatio);
    const triggerData = triggerService.liquityRatioTrigger.encode(proxyAddress, triggerRatio, RatioState.UNDER);

    const strategyOrBundleId = Strategies.MainnetIds.LIQUITY_DSR_SUPPLY;

    const isBundle = false;

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  debtInFrontRepay(
    proxyAddress: EthereumAddress,
    debtInFrontMin: string,
    targetRatioIncrease: number,
  ) {
    requireAddress(proxyAddress);
    const subData = subDataService.liquityDebtInFrontRepaySubData.encode(targetRatioIncrease);
    const triggerData = triggerService.liquityDebtInFrontWithLimitTrigger.encode(proxyAddress, debtInFrontMin);

    const strategyOrBundleId = Strategies.MainnetIds.LIQUITY_DEBT_IN_FRONT_REPAY;

    const isBundle = false;

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
};

export const aaveV2Encode = {
  leverageManagement(
    strategyOrBundleId: number,
    market: EthereumAddress,
    user: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;

    const subData = subDataService.aaveV2LeverageManagementSubData.encode(market, targetRatio, ratioState);
    const triggerData = triggerService.aaveV2RatioTrigger.encode(user, market, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
};

export const aaveV3Encode = {
  closeToAsset(
    strategyOrBundleId: number,
    isBundle: boolean = true,
    triggerData: {
      baseTokenAddress: EthereumAddress, quoteTokenAddress: EthereumAddress, price: number, ratioState: RatioState
    },
    subData: {
      collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number,
    },
  ) {
    const {
      collAsset, collAssetId, debtAsset, debtAssetId,
    } = subData;
    const subDataEncoded = subDataService.aaveV3QuotePriceSubData.encode(collAsset, collAssetId, debtAsset, debtAssetId);

    const {
      baseTokenAddress, quoteTokenAddress, price, ratioState,
    } = triggerData;
    const triggerDataEncoded = triggerService.aaveV3QuotePriceTrigger.encode(baseTokenAddress, quoteTokenAddress, price, ratioState);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },
  closeToAssetWithMaximumGasPrice(
    strategyOrBundleId: number,
    isBundle: boolean = true,
    triggerData: {
      baseTokenAddress: EthereumAddress, quoteTokenAddress: EthereumAddress, price: number, ratioState: RatioState, maximumGasPrice: number
    },
    subData: {
      collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number,
    },
  ) {
    const {
      collAsset, collAssetId, debtAsset, debtAssetId,
    } = subData;
    const subDataEncoded = subDataService.aaveV3QuotePriceSubData.encode(collAsset, collAssetId, debtAsset, debtAssetId);

    const {
      baseTokenAddress, quoteTokenAddress, price, maximumGasPrice, ratioState,
    } = triggerData;
    const triggerDataEncoded = triggerService.aaveV3QuotePriceWithMaximumGasPriceTrigger.encode(baseTokenAddress, quoteTokenAddress, price, ratioState, maximumGasPrice);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },
  leverageManagementOnPrice(
    strategyOrBundleId: number,
    isBundle: boolean = true,
    triggerData: {
      baseTokenAddress: EthereumAddress, quoteTokenAddress: EthereumAddress, price: number, state: RatioState.UNDER
    },
    subData: {
      collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, marketAddr: EthereumAddress, targetRatio: number,
    },
  ) {
    const {
      collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, targetRatio,
    } = subData;
    const subDataEncoded = subDataService.aaveV3LeverageManagementOnPriceSubData.encode(collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, targetRatio);

    const {
      baseTokenAddress, quoteTokenAddress, price, state,
    } = triggerData;
    const triggerDataEncoded = triggerService.aaveV3QuotePriceTrigger.encode(baseTokenAddress, quoteTokenAddress, price, state);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },
  leverageManagement(
    strategyOrBundleId: number,
    market: EthereumAddress,
    user: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
    isGeneric: boolean = false, // added later, isGeneric should be `false` for old strategies (if some are using this). For EOA should be `TRUE` !!! In the future, if we switch new SW subs to generic strategies too, then all new strategies should go with `isGeneric = true`. Old ones should stay the same
  ) {
    const isBundle = true;

    const subData = subDataService.aaveV3LeverageManagementSubData.encode(
      targetRatio,
      ratioState,
      market,
      user,
      isGeneric,
    );
    const triggerData = triggerService.aaveV3RatioTrigger.encode(user, market, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  liquidationProtection(
    strategyOrBundleId: number,
    market: EthereumAddress,
    user: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;

    const subData = subDataService.aaveV3LiquidationProtectionSubData.encode(
      targetRatio,
      ratioState,
      market,
      user,
      true, // isGeneric
    );
    const triggerData = triggerService.aaveV3RatioTrigger.encode(user, market, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  leverageManagementOnPriceGeneric(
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
  ) {
    const isBundle = true;
    const subDataEncoded = subDataService.aaveV3LeverageManagementOnPriceGeneric.encode(
      collAsset,
      collAssetId,
      debtAsset,
      debtAssetId,
      marketAddr,
      targetRatio,
      user,
    );
    const triggerDataEncoded = triggerService.aaveV3QuotePriceTrigger.encode(collAsset, debtAsset, price, ratioState);
    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },

  closeOnPriceGeneric(
    strategyOrBundleId: number,
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    marketAddr: EthereumAddress,
    user: EthereumAddress,
    stopLossPrice: number = 0,
    stopLossType: CloseToAssetType = CloseToAssetType.DEBT,
    takeProfitPrice: number = 0,
    takeProfitType: CloseToAssetType = CloseToAssetType.COLLATERAL,
  ) {
    const isBundle = true;
    const closeType = getCloseStrategyType(stopLossPrice, stopLossType, takeProfitPrice, takeProfitType);

    const subDataEncoded = subDataService.aaveV3CloseGenericSubData.encode(collAsset, collAssetId, debtAsset, debtAssetId, closeType, marketAddr, user);
    const triggerDataEncoded = triggerService.aaveV3QuotePriceRangeTrigger.encode(collAsset, debtAsset, stopLossPrice, takeProfitPrice);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },

  tsiOptimizedCloseOnPriceGeneric(
    strategyOrBundleId: number,
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    marketAddr: EthereumAddress,
    user: EthereumAddress,
    tsi: string,
    slippage: string,
    stopLossPrice: number = 0,
    stopLossType: CloseToAssetType = CloseToAssetType.DEBT,
    takeProfitPrice: number = 0,
    takeProfitType: CloseToAssetType = CloseToAssetType.COLLATERAL,
  ) {
    const isBundle = true;
    const closeType = getCloseStrategyType(stopLossPrice, stopLossType, takeProfitPrice, takeProfitType);

    const subDataEncoded = subDataService.aaveV3TsiOptimizedCloseGenericSubData.encode(
      collAsset, collAssetId, debtAsset, debtAssetId, closeType, marketAddr, user, tsi, slippage,
    );
    const triggerDataEncoded = triggerService.aaveV3QuotePriceRangeTrigger.encode(collAsset, debtAsset, stopLossPrice, takeProfitPrice);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },

  tsiOptimizedLeverageManagementGeneric(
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
  ) {
    const isBundle = true;
    const ratioState = isBoost ? RatioState.OVER : RatioState.UNDER;
    const subDataEncoded = subDataService.aaveV3TsiOptimizedLeverageManagementSubData.encode(
      collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, user, ratioState, minimumRatio, targetAmount, minPrice, maxPrice, tsi, slippage,
    );
    const triggerDataEncoded = triggerService.aaveV3QuotePriceTrigger.encode(collAsset, debtAsset, price, priceState);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },

  collateralSwitch(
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
  ) {
    const isBundle = false;

    const subDataEncoded = subDataService.aaveV3CollateralSwitchSubData.encode(fromAsset, fromAssetId, toAsset, toAssetId, marketAddr, amountToSwitch);
    const triggerDataEncoded = triggerService.aaveV3QuotePriceTrigger.encode(baseTokenAddress, quoteTokenAddress, price, state);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },

  collateralSwitchGeneric(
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
  ) {
    const isBundle = false;

    const subDataEncoded = subDataService.aaveV3GenericFLCollateralSwitchSubData.encode(
      fromAsset, fromAssetId, toAsset, toAssetId, marketAddr, amountToSwitch, user,
    );
    const triggerDataEncoded = triggerService.aaveV3QuotePriceTrigger.encode(baseTokenAddress, quoteTokenAddress, price, state);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },

  debtSwitch(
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
  ) {
    const isBundle = false;

    const subDataEncoded = subDataService.aaveV3DebtSwitchSubData.encode(fromAsset, fromAssetId, toAsset, toAssetId, marketAddr, amountToSwitch, user);
    const triggerDataEncoded = triggerService.aaveV3QuotePriceTrigger.encode(baseTokenAddress, quoteTokenAddress, price, state);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },
};

export const compoundV2Encode = {
  leverageManagement(
    strategyOrBundleId: number,
    user: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;

    const subData = subDataService.compoundV2LeverageManagementSubData.encode(targetRatio, ratioState);
    const triggerData = triggerService.compoundV2RatioTrigger.encode(user, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
};

export const compoundV3Encode = {
  leverageManagement(
    strategyOrBundleId: number,
    market: EthereumAddress,
    baseToken: EthereumAddress,
    user: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;

    const subData = subDataService.compoundV3LeverageManagementSubData.encode(market, baseToken, targetRatio, ratioState);
    const triggerData = triggerService.compoundV3RatioTrigger.encode(user, market, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  liquidationProtection(
    strategyOrBundleId: number,
    market: EthereumAddress,
    baseToken: EthereumAddress,
    user: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;

    const subData = subDataService.compoundV3LiquidationProtectionSubData.encode(market, baseToken, targetRatio, ratioState);
    const triggerData = triggerService.compoundV3RatioTrigger.encode(user, market, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  leverageManagementOnPrice(
    strategyOrBundleId: number,
    market: EthereumAddress,
    collToken: EthereumAddress,
    baseToken: EthereumAddress,
    targetRatio: number,
    price: number,
    priceState: RatioState,
    ratioState: RatioState, // REPAY for repay on price, BOOST for boost on price
    user: EthereumAddress,
  ) {
    const isBundle = true;
    const subDataEncoded = subDataService.compoundV3LeverageManagementOnPriceSubData.encode(market, collToken, baseToken, targetRatio, ratioState, user);
    const triggerDataEncoded = triggerService.compoundV3PriceTrigger.encode(market, collToken, user, price, priceState);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },
  closeOnPrice(
    strategyOrBundleId: number,
    market: EthereumAddress,
    collToken: EthereumAddress,
    baseToken: EthereumAddress,
    stopLossPrice: number = 0,
    stopLossType: CloseToAssetType = CloseToAssetType.DEBT,
    takeProfitPrice: number = 0,
    takeProfitType: CloseToAssetType = CloseToAssetType.COLLATERAL,
    user: EthereumAddress,
  ) {
    const isBundle = true;
    const closeType = getCloseStrategyType(stopLossPrice, stopLossType, takeProfitPrice, takeProfitType);

    const subDataEncoded = subDataService.compoundV3CloseSubData.encode(market, collToken, baseToken, closeType, user);
    const triggerDataEncoded = triggerService.compoundV3PriceRangeTrigger.encode(market, collToken, stopLossPrice, takeProfitPrice);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },
};

export const exchangeEncode = {
  dca(
    fromToken: EthereumAddress,
    toToken: EthereumAddress,
    amount: string,
    timestamp: number,
    interval: number,
    network: ChainId,
  ) {
    requireAddresses([fromToken, toToken]);
    const subData = subDataService.exchangeDcaSubData.encode(fromToken, toToken, amount, interval);
    const triggerData = triggerService.exchangeTimestampTrigger.encode(timestamp, interval);

    const strategyId = STRATEGY_IDS[network].EXCHANGE_DCA;

    return [strategyId, false, triggerData, subData];
  },
  limitOrder(
    fromToken: EthereumAddress,
    toToken: EthereumAddress,
    amount: string,
    targetPrice: string,
    goodUntil: string | number,
    orderType: OrderType,
    fromTokenDecimals: number,
    toTokenDecimals: number,
    network: ChainId,
  ) {
    requireAddresses([fromToken, toToken]);
    const subData = subDataService.exchangeLimitOrderSubData.encode(fromToken, toToken, amount);
    const triggerData = triggerService.exchangeOffchainPriceTrigger.encode(targetPrice, Number(goodUntil), orderType, fromTokenDecimals, toTokenDecimals);

    const strategyId = STRATEGY_IDS[network].EXCHANGE_LIMIT_ORDER;

    return [strategyId, false, triggerData, subData];
  },
};

export const sparkEncode = {
  leverageManagementOnPrice(
    strategyOrBundleId: number,
    isBundle: boolean = true,
    triggerData: {
      baseTokenAddr: EthereumAddress, quoteTokenAddr: EthereumAddress, price: number, ratioState: RatioState
    },
    subData: {
      collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number, marketAddr: EthereumAddress, targetRatio: number,
    },
  ) {
    const {
      collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, targetRatio,
    } = subData;
    const subDataEncoded = subDataService.sparkLeverageManagementOnPriceSubData.encode(collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, targetRatio);

    const {
      baseTokenAddr, quoteTokenAddr, price, ratioState,
    } = triggerData;
    const triggerDataEncoded = triggerService.sparkQuotePriceTrigger.encode(baseTokenAddr, quoteTokenAddr, price, ratioState);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },

  closeOnPriceGeneric(
    strategyOrBundleId: number,
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    marketAddr: EthereumAddress,
    user: EthereumAddress,
    stopLossPrice: number = 0,
    stopLossType: CloseToAssetType = CloseToAssetType.DEBT,
    takeProfitPrice: number = 0,
    takeProfitType: CloseToAssetType = CloseToAssetType.COLLATERAL,
  ) {
    const isBundle = true;
    const closeType = getCloseStrategyType(stopLossPrice, stopLossType, takeProfitPrice, takeProfitType);

    const subDataEncoded = subDataService.sparkCloseGenericSubData.encode(collAsset, collAssetId, debtAsset, debtAssetId, closeType, marketAddr, user);
    const triggerDataEncoded = triggerService.sparkQuotePriceRangeTrigger.encode(collAsset, debtAsset, stopLossPrice, takeProfitPrice);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },

  leverageManagement(
    strategyOrBundleId: number,
    market: EthereumAddress,
    user: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;

    const subData = subDataService.sparkLeverageManagementSubData.encode(
      targetRatio,
      ratioState,
    );
    const triggerData = triggerService.sparkRatioTrigger.encode(user, market, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  liquidationProtection(
    strategyOrBundleId: number,
    market: EthereumAddress,
    user: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;

    const subData = subDataService.sparkLiquidationProtectionSubData.encode(
      targetRatio,
      ratioState,
    );
    const triggerData = triggerService.sparkRatioTrigger.encode(user, market, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  leverageManagementGeneric(
    strategyOrBundleId: number,
    market: EthereumAddress,
    user: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;

    const subData = subDataService.sparkGenericLeverageManagementSubData.encode(
      targetRatio,
      ratioState,
      market,
      user,
    );
    const triggerData = triggerService.sparkRatioTrigger.encode(user, market, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  liquidationProtectionGeneric(
    strategyOrBundleId: number,
    market: EthereumAddress,
    user: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;

    const subData = subDataService.sparkGenericLiquidationProtectionSubData.encode(
      targetRatio,
      ratioState,
      market,
      user,
    );
    const triggerData = triggerService.sparkRatioTrigger.encode(user, market, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  leverageManagementOnPriceGeneric(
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
  ) {
    const isBundle = true;
    const subData = subDataService.sparkLeverageManagementOnPriceGenericSubData.encode(
      collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, targetRatio, user,
    );
    const triggerData = triggerService.sparkQuotePriceTrigger.encode(collAsset, debtAsset, price, ratioState);
    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  collateralSwitch(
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
  ) {
    const isBundle = false;

    const subDataEncoded = subDataService.sparkCollateralSwitchSubData.encode(fromAsset, fromAssetId, toAsset, toAssetId, marketAddr, amountToSwitch);
    const triggerDataEncoded = triggerService.sparkQuotePriceTrigger.encode(baseTokenAddress, quoteTokenAddress, price, state);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },

  collateralSwitchGeneric(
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
  ) {
    const isBundle = false;

    const subDataEncoded = subDataService.sparkGenericFLCollateralSwitchSubData.encode(
      fromAsset, fromAssetId, toAsset, toAssetId, marketAddr, amountToSwitch, user,
    );
    const triggerDataEncoded = triggerService.sparkQuotePriceTrigger.encode(baseTokenAddress, quoteTokenAddress, price, state);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },
};

export const crvUSDEncode = {
  leverageManagement(
    owner: EthereumAddress,
    controllerAddr: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
    collTokenAddr: EthereumAddress,
    crvUSDAddr: EthereumAddress,
  ) {
    const subData = subDataService.crvUSDLeverageManagementSubData.encode(controllerAddr, ratioState, targetRatio, collTokenAddr, crvUSDAddr);
    const triggerData = triggerService.crvUSDRatioTrigger.encode(owner, controllerAddr, triggerRatio, ratioState);

    // over is boost, under is repay
    const strategyOrBundleId = ratioState === RatioState.OVER ? Bundles.MainnetIds.CRVUSD_BOOST : Bundles.MainnetIds.CRVUSD_REPAY;
    const isBundle = true;

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  payback(
    proxyAddress: EthereumAddress,
    addressToPullTokensFrom: EthereumAddress,
    positionOwner: EthereumAddress,
    paybackAmount: string,
    crvUSDAddr: EthereumAddress,
    controllerAddr: EthereumAddress,
    minHealthRatio: number,
  ) {
    const subData = subDataService.crvUSDPaybackSubData.encode(controllerAddr, addressToPullTokensFrom, positionOwner, paybackAmount, crvUSDAddr);
    const triggerData = triggerService.crvUsdHealthRatioTrigger.encode(proxyAddress, controllerAddr, minHealthRatio);

    const strategyId = Strategies.MainnetIds.CURVEUSD_PAYBACK;
    const isBundle = false;

    return [strategyId, isBundle, triggerData, subData];
  },
};

export type MorphoBlueBundleStrategy = 'repay' | 'boost' | 'repayOnPrice' | 'boostOnPrice' | 'close' | 'liquidationProtection';

function getMorphoBlueBundlesIds(network: ChainId) {
  switch (network) {
    case ChainId.Ethereum:
      return Bundles.MainnetIds;
    case ChainId.Base:
      return Bundles.BaseIds;
    case ChainId.Arbitrum:
      return Bundles.ArbitrumIds;
    default:
      throw new Error(`Morpho Blue strategies are not supported on chain ${network}`);
  }
}

export function getMorphoBlueBundleId(
  network: ChainId,
  strategy: MorphoBlueBundleStrategy,
  isEOA: boolean,
): number {
  const bundlesIds = getMorphoBlueBundlesIds(network);

  switch (strategy) {
    case 'repay':
      return isEOA ? bundlesIds.MORPHO_BLUE_EOA_REPAY : bundlesIds.MORPHO_BLUE_REPAY;
    case 'boost':
      return isEOA ? bundlesIds.MORPHO_BLUE_EOA_BOOST : bundlesIds.MORPHO_BLUE_BOOST;
    case 'repayOnPrice':
      return isEOA ? bundlesIds.MORPHO_BLUE_EOA_REPAY_ON_PRICE : bundlesIds.MORPHO_BLUE_REPAY_ON_PRICE;
    case 'boostOnPrice':
      return isEOA ? bundlesIds.MORPHO_BLUE_EOA_BOOST_ON_PRICE : bundlesIds.MORPHO_BLUE_BOOST_ON_PRICE;
    case 'close':
      return isEOA ? bundlesIds.MORPHO_BLUE_EOA_CLOSE : bundlesIds.MORPHO_BLUE_CLOSE;
    case 'liquidationProtection':
      return isEOA ? bundlesIds.MORPHO_BLUE_EOA_LIQUIDATION_PROTECTION : bundlesIds.MORPHO_BLUE_SW_LIQUIDATION_PROTECTION;
    default:
      throw new Error(`Unknown Morpho Blue strategy: ${strategy}`);
  }
}

export const morphoBlueEncode = {
  leverageManagement(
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
    isEOA: boolean,
    network: ChainId,
  ) {
    const subData = subDataService.morphoBlueLeverageManagementSubData.encode(loanToken, collToken, oracle, irm, lltv, ratioState, targetRatio, user, isEOA);

    const triggerData = triggerService.morphoBlueRatioTrigger.encode(marketId, user, triggerRatio, ratioState);

    // over is boost, under is repay
    const isBoost = ratioState === RatioState.OVER;
    const bundleId = getMorphoBlueBundleId(network, isBoost ? 'boost' : 'repay', isEOA);
    const isBundle = true;

    return [bundleId, isBundle, triggerData, subData];
  },

  liquidationProtection(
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
    isEOA: boolean,
    network: ChainId,
  ) {
    const subData = subDataService.morphoBlueLiquidationProtectionSubData.encode(loanToken, collToken, oracle, irm, lltv, ratioState, targetRatio, user, isEOA);

    const triggerData = triggerService.morphoBlueRatioTrigger.encode(marketId, user, triggerRatio, ratioState);

    const bundleId = getMorphoBlueBundleId(network, 'liquidationProtection', isEOA);
    const isBundle = true;

    return [bundleId, isBundle, triggerData, subData];
  },

  leverageManagementOnPrice(
    strategyOrBundleId: number,
    isBundle: boolean = true,
    loanToken: EthereumAddress,
    collToken: EthereumAddress,
    oracle: EthereumAddress,
    irm: EthereumAddress,
    lltv: string,
    user: EthereumAddress,
    targetRatio: number,
    price: number,
    priceState: RatioState,
  ) {
    const subData = subDataService.morphoBlueLeverageManagementOnPriceSubData.encode(loanToken, collToken, oracle, irm, lltv, targetRatio, user);
    const triggerData = triggerService.morphoBluePriceTrigger.encode(oracle, collToken, loanToken, price, priceState);
    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  leverageManagementOnPriceGeneric(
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
  ) {
    const subData = subDataService.morphoBlueLeverageManagementOnPriceSubData.encode(loanToken, collToken, oracle, irm, lltv, targetRatio, user);
    const triggerData = triggerService.morphoBluePriceTrigger.encode(oracle, collToken, loanToken, price, priceState);

    const bundleId = getMorphoBlueBundleId(network, isBoost ? 'boostOnPrice' : 'repayOnPrice', isEOA);
    const isBundle = true;

    return [bundleId, isBundle, triggerData, subData];
  },
  closeOnPrice(
    strategyOrBundleId: number,
    loanToken: EthereumAddress,
    collToken: EthereumAddress,
    oracle: EthereumAddress,
    irm: EthereumAddress,
    lltv: string,
    user: EthereumAddress,
    stopLossPrice: number = 0,
    stopLossType: CloseToAssetType = CloseToAssetType.DEBT,
    takeProfitPrice: number = 0,
    takeProfitType: CloseToAssetType = CloseToAssetType.COLLATERAL,
  ) {
    const isBundle = true;
    const closeType = getCloseStrategyType(stopLossPrice, stopLossType, takeProfitPrice, takeProfitType);

    const subDataEncoded = subDataService.morphoBlueCloseOnPriceSubData.encode(loanToken, collToken, oracle, irm, lltv, user, closeType);
    const triggerDataEncoded = triggerService.morphoBluePriceRangeTrigger.encode(oracle, collToken, loanToken, stopLossPrice, takeProfitPrice);

    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },
  closeOnPriceGeneric(
    loanToken: EthereumAddress,
    collToken: EthereumAddress,
    oracle: EthereumAddress,
    irm: EthereumAddress,
    lltv: string,
    user: EthereumAddress,
    stopLossPrice: number = 0,
    stopLossType: CloseToAssetType = CloseToAssetType.DEBT,
    takeProfitPrice: number = 0,
    takeProfitType: CloseToAssetType = CloseToAssetType.COLLATERAL,
    isEOA: boolean,
    network: ChainId,
  ) {
    const isBundle = true;
    const closeType = getCloseStrategyType(stopLossPrice, stopLossType, takeProfitPrice, takeProfitType);

    const subDataEncoded = subDataService.morphoBlueCloseOnPriceSubData.encode(loanToken, collToken, oracle, irm, lltv, user, closeType);
    const triggerDataEncoded = triggerService.morphoBluePriceRangeTrigger.encode(oracle, collToken, loanToken, stopLossPrice, takeProfitPrice);

    const bundleId = getMorphoBlueBundleId(network, 'close', isEOA);

    return [bundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },
};

export const liquityV2Encode = {
  leverageManagement(
    market: EthereumAddress,
    troveId: string,
    collToken: EthereumAddress,
    boldToken: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
    strategyOrBundleId: number,
  ) {
    const isBundle = true;
    const subData = subDataService.liquityV2LeverageManagementSubData.encode(market, troveId, collToken, boldToken, ratioState, targetRatio);
    const triggerData = triggerService.liquityV2RatioTrigger.encode(market, troveId, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  closeOnPrice(
    strategyOrBundleId: number,
    market: EthereumAddress,
    troveId: string,
    collToken: EthereumAddress,
    boldToken: EthereumAddress,
    stopLossPrice: number = 0,
    stopLossType: CloseToAssetType = CloseToAssetType.DEBT,
    takeProfitPrice: number = 0,
    takeProfitType: CloseToAssetType = CloseToAssetType.COLLATERAL,
  ) {
    const isBundle = true;
    const closeType = getCloseStrategyType(stopLossPrice, stopLossType, takeProfitPrice, takeProfitType);

    const subData = subDataService.liquityV2CloseSubData.encode(market, troveId, collToken, boldToken, closeType);
    const triggerData = triggerService.closePriceTrigger.encode(collToken, stopLossPrice, takeProfitPrice);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  leverageManagementOnPrice(
    strategyOrBundleId: number,
    market: EthereumAddress,
    price: number,
    state: RatioState,
    troveId: string,
    collToken: EthereumAddress,
    boldToken: EthereumAddress,
    targetRatio: number,
    isRepayOnPrice: boolean,
  ) {
    const subDataEncoded = subDataService.liquityV2LeverageManagementOnPriceSubData.encode(
      market, troveId, collToken, boldToken, targetRatio, isRepayOnPrice,
    );

    const triggerDataEncoded = triggerService.liquityV2QuotePriceTrigger.encode(market, price, state);
    const isBundle = true;
    return [strategyOrBundleId, isBundle, triggerDataEncoded, subDataEncoded];
  },
  payback(
    market: EthereumAddress,
    troveId: string,
    boldToken: EthereumAddress,
    targetRatio: number,
    ratioState: RatioState,
    triggerRatio: number,
  ) {
    const strategyId = Strategies.MainnetIds.LIQUITY_V2_PAYBACK;
    const isBundle = false;

    const subData = subDataService.liquityV2PaybackSubData.encode(market, troveId, boldToken, targetRatio, ratioState);
    const triggerData = triggerService.liquityV2RatioTrigger.encode(market, troveId, triggerRatio, ratioState);

    return [strategyId, isBundle, triggerData, subData];
  },
};

export const fluidEncode = {
  leverageManagement(
    nftId: string,
    vault: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
    strategyOrBundleId: number,
  ) {
    const isBundle = true;
    const subData = subDataService.fluidLeverageManagementSubData.encode(nftId, vault, ratioState, targetRatio);
    const triggerData = triggerService.fluidRatioTrigger.encode(nftId, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  liquidationProtection(
    nftId: string,
    vault: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
    strategyOrBundleId: number,
  ) {
    const isBundle = true;
    const subData = subDataService.fluidLiquidationProtectionSubData.encode(nftId, vault, ratioState, targetRatio);
    const triggerData = triggerService.fluidRatioTrigger.encode(nftId, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

};

export const aaveV4Encode = {
  leverageManagement(
    strategyOrBundleId: number,
    owner: EthereumAddress,
    spoke: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;
    const subData = subDataService.aaveV4LeverageManagementSubData.encode(spoke, owner, ratioState, targetRatio);
    const triggerData = triggerService.aaveV4RatioTrigger.encode(owner, spoke, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  liquidationProtection(
    strategyOrBundleId: number,
    owner: EthereumAddress,
    spoke: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    triggerRatio: number,
  ) {
    const isBundle = true;
    const subData = subDataService.aaveV4LiquidationProtectionSubData.encode(spoke, owner, ratioState, targetRatio);
    const triggerData = triggerService.aaveV4RatioTrigger.encode(owner, spoke, triggerRatio, ratioState);

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },

  leverageManagementOnPrice(
    strategyOrBundleId: number,
    owner: EthereumAddress,
    spoke: EthereumAddress,
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    targetRatio: number,
    price: string,
    priceState: RatioState,
    ratioState: RatioState, // UNDER for repay, OVER for boost
  ) {
    const isBundle = true;
    const subData = subDataService.aaveV4LeverageManagementOnPriceSubData.encode(
      spoke,
      owner,
      collAsset,
      collAssetId,
      debtAsset,
      debtAssetId,
      ratioState,
      targetRatio,
    );
    const triggerData = triggerService.aaveV4QuotePriceTrigger.encode(
      spoke,
      collAssetId,
      debtAssetId,
      price,
      priceState,
    );

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  closeOnPrice(
    strategyOrBundleId: number,
    owner: EthereumAddress,
    spoke: EthereumAddress,
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    stopLossPrice: string = '0',
    stopLossType: CloseToAssetType = CloseToAssetType.DEBT,
    takeProfitPrice: string = '0',
    takeProfitType: CloseToAssetType = CloseToAssetType.COLLATERAL,
  ) {
    const isBundle = true;
    const closeType = getCloseStrategyType(stopLossPrice, stopLossType, takeProfitPrice, takeProfitType);

    const subData = subDataService.aaveV4CloseSubData.encode(
      spoke,
      owner,
      collAsset,
      collAssetId,
      debtAsset,
      debtAssetId,
      closeType,
    );
    const triggerData = triggerService.aaveV4QuotePriceRangeTrigger.encode(
      spoke,
      collAssetId,
      debtAssetId,
      stopLossPrice,
      takeProfitPrice,
    );

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
  collateralSwitch(
    strategyOrBundleId: number,
    owner: EthereumAddress,
    spoke: EthereumAddress,
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    amountToSwitch: string,
    price: string,
    ratioState: RatioState,
  ) {
    const isBundle = false;
    const subData = subDataService.aaveV4CollateralSwitchSubData.encode(
      spoke,
      owner,
      fromAsset,
      fromAssetId,
      toAsset,
      toAssetId,
      amountToSwitch,
    );
    const triggerData = triggerService.aaveV4QuotePriceTrigger.encode(
      spoke,
      fromAssetId, // baseTokenId
      toAssetId, // quoteTokenId
      price,
      ratioState,
    );

    return [strategyOrBundleId, isBundle, triggerData, subData];
  },
};
