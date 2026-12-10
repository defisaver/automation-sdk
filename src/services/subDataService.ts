import Dec from 'decimal.js';
import AbiCoder from 'web3-eth-abi';
import { fromWei, toWei } from 'web3-utils';

import { assetAmountInEth, getAssetInfo, getAssetInfoByAddress } from '@defisaver/tokens';
import { otherAddresses } from '@defisaver/sdk';

import type { SubData, EthereumAddress } from '../types';
import type { CloseStrategyType } from '../types/enums';
import {
  ChainId, CollActionType, DebtActionType, RatioState,
} from '../types/enums';

import { EMPTY_SLOT, ZERO_ADDRESS } from '../constants';

import { compareAddresses, ratioPercentageToWei, weiToRatioPercentage } from './utils';

/**
 _______   _______ .______   .______       _______   ______     ___   .___________. _______  _______
|       \ |   ____||   _  \  |   _  \     |   ____| /      |   /   \  |           ||   ____||       \
|  .--.  ||  |__   |  |_)  | |  |_)  |    |  |__   |  ,----'  /  ^  \ `---|  |----`|  |__   |  .--.  |
|  |  |  ||   __|  |   ___/  |      /     |   __|  |  |      /  /_\  \    |  |     |   __|  |  |  |  |
|  '--'  ||  |____ |  |      |  |\  \----.|  |____ |  `----./  _____  \   |  |     |  |____ |  '--'  |
|_______/ |_______|| _|      | _| `._____||_______| \______/__/     \__\  |__|     |_______||_______/
 */
export const morphoAaveV2LeverageManagementSubData = {
  decode(subData: SubData): { targetRatio: number } {
    const ratioWei = AbiCoder.decodeParameter('uint128', subData[1]) as any as string;
    const targetRatio = weiToRatioPercentage(ratioWei);

    return { targetRatio };
  },
};
export const cBondsRebondSubData = {
  decode(subData: SubData): { bondId: string } {
    const bondId = AbiCoder.decodeParameter('uint256', subData[1])!.toString();
    return { bondId };
  },
};
export const liquityPaybackUsingChickenBondSubData = {
  /**
   * @param sourceId bondId or subId
   * @param sourceType 0 for bond, 1 for subId
   * @param chainId
   */
  encode: (sourceId: string, sourceType: number, chainId: ChainId = ChainId.Ethereum): SubData => {
    const sourceIdEncoded = AbiCoder.encodeParameter('uint256', sourceId);
    const sourceTypeEncoded = AbiCoder.encodeParameter('uint256', sourceType);
    const lusdAddressEncoded = AbiCoder.encodeParameter('address', getAssetInfo('LUSD', chainId).address);
    const bLusdAddressEncoded = AbiCoder.encodeParameter('address', getAssetInfo('bLUSD', chainId).address);

    return [sourceIdEncoded, sourceTypeEncoded, lusdAddressEncoded, bLusdAddressEncoded];
  },
  decode: (subData: SubData) => {
    const sourceId = AbiCoder.decodeParameter('uint256', subData[0])!.toString();
    const sourceType = AbiCoder.decodeParameter('uint256', subData[1])!.toString();

    return { sourceId, sourceType };
  },
};

/**
.___  ___.      ___       __  ___  _______ .______
|   \/   |     /   \     |  |/  / |   ____||   _  \
|  \  /  |    /  ^  \    |  '  /  |  |__   |  |_)  |
|  |\/|  |   /  /_\  \   |    <   |   __|  |      /
|  |  |  |  /  _____  \  |  .  \  |  |____ |  |\  \----.
|__|  |__| /__/     \__\ |__|\__\ |_______|| _| `._____|
 */
export const makerRepayFromSavingsSubData = {
  encode(
    vaultId: number,
    targetRatioPercentage: number,
    chainId: ChainId,
    daiAddr?: EthereumAddress,
    mcdCdpManagerAddr?: EthereumAddress,
  ): SubData {
    const _daiAddr = daiAddr || getAssetInfo('DAI', chainId).address;
    // @ts-ignore // TODO - this requires change in @defisaver/tokens
    const _mcdCdpManagerAddr = mcdCdpManagerAddr || otherAddresses(chainId).McdCdpManager;

    const vaultIdEncoded = AbiCoder.encodeParameter('uint256', vaultId.toString());
    const targetRatioWei = ratioPercentageToWei(targetRatioPercentage);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', targetRatioWei);
    const daiAddrEncoded = AbiCoder.encodeParameter('address', _daiAddr);
    const mcdManagerAddrEncoded = AbiCoder.encodeParameter('address', _mcdCdpManagerAddr);

    return [vaultIdEncoded, targetRatioEncoded, daiAddrEncoded, mcdManagerAddrEncoded];
  },
  decode(subData: SubData): { vaultId: number, daiAddr: string, mcdManagerAddr: string, targetRatio: number } {
    const vaultId = +AbiCoder.decodeParameter('uint256', subData[0])!.toString();

    const weiRatio = AbiCoder.decodeParameter('uint256', subData[1]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);

    const daiAddr = AbiCoder.decodeParameter('address', subData[2])!.toString();
    const mcdManagerAddr = AbiCoder.decodeParameter('address', subData[3])!.toString();

    return {
      vaultId, targetRatio, daiAddr, mcdManagerAddr,
    };
  },
};
export const makerCloseSubData = {
  encode(
    vaultId: number,
    closeToAssetAddr: EthereumAddress,
    chainId: ChainId,
    daiAddr?: EthereumAddress,
    mcdCdpManagerAddr?: EthereumAddress,
  ): SubData {
    const _daiAddr = daiAddr || getAssetInfo('DAI', chainId).address;
    // @ts-ignore // TODO - this requires change in @defisaver/tokens
    const _mcdCdpManagerAddr = mcdCdpManagerAddr || otherAddresses(chainId).McdCdpManager;

    const vaultIdEncoded = AbiCoder.encodeParameter('uint256', vaultId.toString());
    const daiAddrEncoded = AbiCoder.encodeParameter('address', _daiAddr);
    const mcdManagerAddrEncoded = AbiCoder.encodeParameter('address', _mcdCdpManagerAddr);

    if (compareAddresses(closeToAssetAddr, _daiAddr)) {
      // Close to DAI strategy
      return [vaultIdEncoded, daiAddrEncoded, mcdManagerAddrEncoded];
    }
    // Close to collateral strategy
    const collAddrEncoded = AbiCoder.encodeParameter('address', closeToAssetAddr);
    return [vaultIdEncoded, collAddrEncoded, daiAddrEncoded, mcdManagerAddrEncoded];
  },
  decode(subData: SubData): { vaultId: number, closeToAssetAddr: EthereumAddress } {
    const vaultId = +AbiCoder.decodeParameter('uint256', subData[0])!;
    // if closing to collateral, asset addr will be 2nd param out of 4
    // if closing to DAI, will return 2nd param out of 3, which will be DAI addr
    const closeToAssetAddr = AbiCoder.decodeParameter('address', subData[1])!.toString();

    return {
      vaultId, closeToAssetAddr,
    };
  },
};
export const legacyMakerLeverageManagementSubData = {
  decode: (subData:SubData) => {
    const vaultId = +AbiCoder.decodeParameter('uint256', subData[0])!.toString();
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[1]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);
    return { vaultId, targetRatio };
  },
};

export const makerLeverageManagementSubData = {
  encode(
    vaultId: number,
    targetRatio: number,
    daiAddr?: EthereumAddress,
  ): SubData {
    const encodedVaultId = AbiCoder.encodeParameter('uint256', vaultId);
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const encodedDaiAddr = AbiCoder.encodeParameter('address', daiAddr || getAssetInfo('DAI', 1).address);
    return [encodedVaultId, encodedTargetRatio, encodedDaiAddr];
  },
  decode(subData: SubData): { vaultId: number, targetRatio: number, daiAddr: string } {
    const vaultId = +AbiCoder.decodeParameter('uint256', subData[0])!.toString();
    const targetRatio = weiToRatioPercentage(AbiCoder.decodeParameter('uint256', subData[1]) as any as string);
    const daiAddr = AbiCoder.decodeParameter('address', subData[2])!.toString();

    return { vaultId, targetRatio, daiAddr };
  },
};

export const makerLiquidationProtectionSubData = makerLeverageManagementSubData;


/**
  __       __    ______      __    __   __  .___________.____    ____    ____    ____  __
|  |     |  |  /  __  \    |  |  |  | |  | |           |\   \  /   /    \   \  /   / /_ |
|  |     |  | |  |  |  |   |  |  |  | |  | `---|  |----` \   \/   /      \   \/   /   | |
|  |     |  | |  |  |  |   |  |  |  | |  |     |  |       \_    _/        \      /    | |
|  `----.|  | |  `--'  '--.|  `--'  | |  |     |  |         |  |           \    /     | |
|_______||__|  \_____\_____\\______/  |__|     |__|         |__|            \__/      |_|
 */
export const liquityRepayFromSavingsSubData = {
  decode(subData: SubData): { targetRatio: number } {
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[1]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);

    return { targetRatio };
  },
};
export const legacyLiquityLeverageManagementSubData = {
  decode: (subData:SubData) => {
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[1]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);
    return { targetRatio };
  },
};
export const liquityLeverageManagementSubData = {
  encode(
    targetRatio: number,
    ratioState: RatioState,
  ): SubData {
    const encodedRatioState = AbiCoder.encodeParameter('uint8', ratioState);
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));

    const isRepay = ratioState === RatioState.UNDER;
    const collActionType = isRepay ? CollActionType.WITHDRAW : CollActionType.SUPPLY;
    const debtActionType = isRepay ? DebtActionType.PAYBACK : DebtActionType.BORROW;

    const collActionTypeEncoded = AbiCoder.encodeParameter('uint8', collActionType);
    const debtActionTypeEncoded = AbiCoder.encodeParameter('uint8', debtActionType);

    return [encodedRatioState, encodedTargetRatio, collActionTypeEncoded, debtActionTypeEncoded];
  },
  decode(subData: SubData): { targetRatio: number, ratioState: RatioState } {
    const ratioState = AbiCoder.decodeParameter('uint8', subData[0]) as any as RatioState;
    const targetRatio = weiToRatioPercentage(AbiCoder.decodeParameter('uint256', subData[1]) as any as string);

    return { targetRatio, ratioState };
  },
};
export const liquityCloseSubData = {
  encode(
    closeToAssetAddr: EthereumAddress,
    chainId: ChainId = ChainId.Ethereum,
    collAddr?: EthereumAddress,
    debtAddr?: EthereumAddress,
  ): SubData {
    const _collAddr = collAddr || getAssetInfo('WETH', chainId).address;
    const _debtAddr = debtAddr || getAssetInfo('LUSD', chainId).address;

    const collAddrEncoded = AbiCoder.encodeParameter('address', _collAddr);
    const debtAddrEncoded = AbiCoder.encodeParameter('address', _debtAddr);
    // if (compareAddresses(closeToAssetAddr, _debtAddr)) { // Closing to debt strategy was not implemented, but it should be in the future
    //   // close to LUSD strategy
    //   return [debtAddrEncoded, collAddrEncoded];
    // }
    // close to collateral strategy
    return [collAddrEncoded, debtAddrEncoded];
  },
  decode(subData: SubData): { closeToAssetAddr: EthereumAddress, debtAddr: string } {
    const closeToAssetAddr = AbiCoder.decodeParameter('address', subData[0])!.toString();
    const debtAddr = AbiCoder.decodeParameter('address', subData[1])!.toString();

    return { closeToAssetAddr, debtAddr };
  },
};
export const liquityDsrPaybackSubData = {
  encode: (targetRatio: number) => {
    const daiAddress = getAssetInfo('DAI').address;
    const lusdAddress = getAssetInfo('LUSD').address;

    const ratioStateEncoded = AbiCoder.encodeParameter('uint8', RatioState.UNDER);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const daiAddressEncoded = AbiCoder.encodeParameter('address', daiAddress);
    const lusdAddressEncoded = AbiCoder.encodeParameter('address', lusdAddress);

    return [ratioStateEncoded, targetRatioEncoded, daiAddressEncoded, lusdAddressEncoded];
  },
  decode: (subData: SubData) => {
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[1]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);
    return { targetRatio };
  },
};
export const liquityDsrSupplySubData = {
  encode: (targetRatio: number) => {
    const daiAddress = getAssetInfo('DAI').address;
    const wethAddress = getAssetInfo('WETH').address;

    const ratioStateEncoded = AbiCoder.encodeParameter('uint8', RatioState.UNDER);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const daiAddressEncoded = AbiCoder.encodeParameter('address', daiAddress);
    const wethAddressEncoded = AbiCoder.encodeParameter('address', wethAddress);

    return [ratioStateEncoded, targetRatioEncoded, daiAddressEncoded, wethAddressEncoded];
  },
  decode: (subData: SubData) => {
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[1]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);
    return { targetRatio };
  },
};
export const liquityDebtInFrontRepaySubData = {
  encode: (targetRatioIncrease: number) => {
    const wethAddress = getAssetInfo('WETH').address;
    const lusdAddress = getAssetInfo('LUSD').address;

    const wethAddressEncoded = AbiCoder.encodeParameter('address', wethAddress);
    const lusdAddressEncoded = AbiCoder.encodeParameter('address', lusdAddress);
    const targetRatioIncreaseEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatioIncrease));
    const withdrawIdEncoded = AbiCoder.encodeParameter('uint8', 1); // withdraw - 1
    const paybackIdEncoded = AbiCoder.encodeParameter('uint8', 0); // payback - 0

    return [wethAddressEncoded, lusdAddressEncoded, targetRatioIncreaseEncoded, withdrawIdEncoded, paybackIdEncoded];
  },
  decode: (subData: SubData) => {
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[2]) as any as string;
    const targetRatioIncrease = weiToRatioPercentage(weiRatio);
    return { targetRatioIncrease };
  },
};

/**
 *  __       __    ______      __    __   __  .___________.____    ____    ____    ____  ___
|  |     |  |  /  __  \    |  |  |  | |  | |           |\   \  /   /    \   \  /   / |__ \
|  |     |  | |  |  |  |   |  |  |  | |  | `---|  |----` \   \/   /      \   \/   /     ) |
|  |     |  | |  |  |  |   |  |  |  | |  |     |  |       \_    _/        \      /     / /
|  `----.|  | |  `--'  '--.|  `--'  | |  |     |  |         |  |           \    /     / /_
|_______||__|  \_____\_____\\______/  |__|     |__|         |__|            \__/     |____|
 */
export const liquityV2LeverageManagementSubData = {
  encode: (
    market: EthereumAddress,
    troveId: string,
    collToken: EthereumAddress,
    boldToken: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
  ) => {
    const marketEncoded = AbiCoder.encodeParameter('address', market);
    const troveIdEncoded = AbiCoder.encodeParameter('uint256', troveId);
    const collTokenEncoded = AbiCoder.encodeParameter('address', collToken);
    const boldTokenEncoded = AbiCoder.encodeParameter('address', boldToken);
    const ratioStateEncoded = AbiCoder.encodeParameter('uint8', ratioState);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));

    const isRepay = ratioState === RatioState.UNDER;
    const collActionType = isRepay ? CollActionType.WITHDRAW : CollActionType.SUPPLY;
    const debtActionType = isRepay ? DebtActionType.PAYBACK : DebtActionType.BORROW;

    const collActionTypeEncoded = AbiCoder.encodeParameter('uint8', collActionType);
    const debtActionTypeEncoded = AbiCoder.encodeParameter('uint8', debtActionType);

    return [
      marketEncoded,
      troveIdEncoded,
      collTokenEncoded,
      boldTokenEncoded,
      ratioStateEncoded,
      targetRatioEncoded,
      collActionTypeEncoded,
      debtActionTypeEncoded,
    ];
  },
  decode: (subData: SubData) => {
    const market = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const troveId = AbiCoder.decodeParameter('uint256', subData[1]) as any as string;
    const collToken = AbiCoder.decodeParameter('address', subData[2]) as any as EthereumAddress;
    const boldToken = AbiCoder.decodeParameter('address', subData[3]) as any as EthereumAddress;
    const ratioState = AbiCoder.decodeParameter('uint8', subData[4]) as any as RatioState;
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[5]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);

    return {
      market, troveId, collToken, boldToken, ratioState, targetRatio,
    };
  },
};
export const liquityV2CloseSubData = {
  encode(
    market: EthereumAddress,
    troveId: string,
    collToken: EthereumAddress,
    boldToken: EthereumAddress,
    closeType: CloseStrategyType,
  ): SubData {
    const marketEncoded = AbiCoder.encodeParameter('address', market);
    const troveIdEncoded = AbiCoder.encodeParameter('uint256', troveId);
    const collAddrEncoded = AbiCoder.encodeParameter('address', collToken);
    const boldTokenEncoded = AbiCoder.encodeParameter('address', boldToken);
    const wethAddress = getAssetInfo('WETH').address;
    const wethAddressEncoded = AbiCoder.encodeParameter('address', wethAddress);
    const gasCompensation = new Dec('0.0375').mul(1e18).toString();
    const gasCompensationEncoded = AbiCoder.encodeParameter('uint256', gasCompensation);
    const closeTypeEncoded = AbiCoder.encodeParameter('uint8', closeType);

    return [
      marketEncoded,
      troveIdEncoded,
      collAddrEncoded,
      boldTokenEncoded,
      wethAddressEncoded,
      gasCompensationEncoded,
      closeTypeEncoded,
    ];
  },
  decode(subData: SubData): {
    market: EthereumAddress,
    troveId: string,
    collToken: EthereumAddress,
    boldToken: EthereumAddress,
    closeType: CloseStrategyType,
  } {
    const market = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const troveId = AbiCoder.decodeParameter('uint256', subData[1]) as any as string;
    const collToken = AbiCoder.decodeParameter('address', subData[2]) as any as EthereumAddress;
    const boldToken = AbiCoder.decodeParameter('address', subData[3]) as any as EthereumAddress;
    // skip wethAddress and gasCompensation
    const closeType = AbiCoder.decodeParameter('uint8', subData[6]) as any as CloseStrategyType;

    return {
      market, troveId, collToken, boldToken, closeType,
    };
  },
};
export const liquityV2LeverageManagementOnPriceSubData = {
  encode(
    market: EthereumAddress,
    troveId: string,
    collToken: EthereumAddress,
    boldToken: EthereumAddress,
    targetRatio: number,
    isRepayOnPrice: boolean,
  ): SubData {
    const encodedMarket = AbiCoder.encodeParameter('address', market);
    const encodedTroveId = AbiCoder.encodeParameter('uint256', troveId);
    const encodedCollToken = AbiCoder.encodeParameter('address', collToken);
    const encodedBoldToken = AbiCoder.encodeParameter('address', boldToken);
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));

    const collActionType = isRepayOnPrice ? CollActionType.WITHDRAW : CollActionType.SUPPLY;
    const debtActionType = isRepayOnPrice ? DebtActionType.PAYBACK : DebtActionType.BORROW;

    const encodedCollActionType = AbiCoder.encodeParameter('uint8', collActionType);
    const encodedDebtActionType = AbiCoder.encodeParameter('uint8', debtActionType);

    return [
      encodedMarket,
      encodedTroveId,
      encodedCollToken,
      encodedBoldToken,
      encodedTargetRatio,
      encodedCollActionType,
      encodedDebtActionType,
    ];
  },
  decode(subData: SubData): {
    market: EthereumAddress,
    troveId: string,
    collToken: EthereumAddress,
    boldToken: EthereumAddress,
    targetRatio: number,
  } {
    const market = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const troveId = AbiCoder.decodeParameter('uint256', subData[1]) as any as string;
    const collToken = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const boldToken = AbiCoder.decodeParameter('address', subData[3]) as unknown as EthereumAddress;
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[4]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);

    return {
      market, troveId, collToken, boldToken, targetRatio,
    };
  },
};
export const liquityV2PaybackSubData = {
  encode: (
    market: EthereumAddress,
    troveId: string,
    boldToken: EthereumAddress,
    targetRatio: number,
    ratioState: RatioState,
  ) => {
    const marketEncoded = AbiCoder.encodeParameter('address', market);
    const troveIdEncoded = AbiCoder.encodeParameter('uint256', troveId);
    const boldTokenEncoded = AbiCoder.encodeParameter('address', boldToken);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const ratioStateEncoded = AbiCoder.encodeParameter('uint8', ratioState);

    return [
      marketEncoded,
      troveIdEncoded,
      boldTokenEncoded,
      targetRatioEncoded,
      ratioStateEncoded,
    ];
  },
  decode: (subData: SubData) => {
    const market = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const troveId = AbiCoder.decodeParameter('uint256', subData[1]) as any as string;
    const boldToken = AbiCoder.decodeParameter('address', subData[2]) as any as EthereumAddress;
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[3]) as any as string;
    const ratioState = AbiCoder.decodeParameter('uint8', subData[4]) as any as RatioState;
    const targetRatio = weiToRatioPercentage(weiRatio);

    return {
      market, troveId, boldToken, ratioState, targetRatio,
    };
  },
};

/**
     ___           ___   ____    ____  _______    ____    ____  ___
    /   \         /   \  \   \  /   / |   ____|   \   \  /   / |__ \
   /  ^  \       /  ^  \  \   \/   /  |  |__       \   \/   /     ) |
  /  /_\  \     /  /_\  \  \      /   |   __|       \      /     / /
 /  _____  \   /  _____  \  \    /    |  |____       \    /     / /_
/__/     \__\ /__/     \__\  \__/     |_______|       \__/     |____|
 */
export const legacyAaveV2LeverageManagementSubData = {
  decode(subData: SubData): { targetRatio: number } {
    const ratioWei = AbiCoder.decodeParameter('uint256', subData[1]) as any as string;
    const targetRatio = weiToRatioPercentage(ratioWei);

    return { targetRatio };
  },
};
export const aaveV2LeverageManagementSubData = {
  encode(
    market: EthereumAddress,
    targetRatio: number,
    ratioState: RatioState,
  ): SubData {
    const encodedMarket = AbiCoder.encodeParameter('address', market);
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const encodedRatioState = AbiCoder.encodeParameter('uint8', ratioState);

    const isBoost = ratioState === RatioState.OVER;

    if (isBoost) {
      const enableAsCollEncoded = AbiCoder.encodeParameter('uint256', 1);
      return [encodedMarket, encodedTargetRatio, encodedRatioState, enableAsCollEncoded];
    }

    return [encodedMarket, encodedTargetRatio, encodedRatioState];
  },
  decode(subData: SubData): { market: EthereumAddress, targetRatio: number, ratioState: RatioState } {
    const market = AbiCoder.decodeParameter('address', subData[0]) as any as EthereumAddress;
    const targetRatio = weiToRatioPercentage(AbiCoder.decodeParameter('uint256', subData[1]) as any as string);
    const ratioState = AbiCoder.decodeParameter('uint8', subData[2]) as any as RatioState;

    return { market, targetRatio, ratioState };
  },
};

/**
     ___           ___   ____    ____  _______    ____    ____  ____
    /   \         /   \  \   \  /   / |   ____|   \   \  /   / |___ \
   /  ^  \       /  ^  \  \   \/   /  |  |__       \   \/   /    __) |
  /  /_\  \     /  /_\  \  \      /   |   __|       \      /    |__ <
 /  _____  \   /  _____  \  \    /    |  |____       \    /     ___) |
/__/     \__\ /__/     \__\  \__/     |_______|       \__/     |____/
 */
export const legacyAaveV3LeverageManagementSubData = {
  decode(subData: SubData): { targetRatio: number } {
    const ratioWei = AbiCoder.decodeParameter('uint256', subData[0]) as any as string;
    const targetRatio = weiToRatioPercentage(ratioWei);

    return { targetRatio };
  },
};

export const aaveV3LeverageManagementSubData = {
  encode(
    targetRatio: number,
    ratioState: RatioState,
    market: EthereumAddress,
    user: EthereumAddress,
    isGeneric: boolean,
  ): SubData {
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const encodedRatioState = AbiCoder.encodeParameter('uint8', ratioState);

    if (isGeneric) {
      const encodedMarket = AbiCoder.encodeParameter('address', market);
      const encodedUser = AbiCoder.encodeParameter('address', user);
      return [encodedTargetRatio, encodedRatioState, encodedMarket, encodedUser];
    }
    const encodedUseDefaultMarket = AbiCoder.encodeParameter('bool', true);
    const encodedUseOnBehalf = AbiCoder.encodeParameter('bool', false);
    return [encodedTargetRatio, encodedRatioState, encodedUseDefaultMarket, encodedUseOnBehalf];
  },
  decode(subData: SubData): { targetRatio: number, ratioState: RatioState } {
    const targetRatio = weiToRatioPercentage(AbiCoder.decodeParameter('uint256', subData[0]) as any as string);
    const ratioState = AbiCoder.decodeParameter('uint8', subData[1]) as any as RatioState;

    return { targetRatio, ratioState };
  },
};

export const aaveV3LiquidationProtectionSubData = aaveV3LeverageManagementSubData;

export const aaveV3LeverageManagementOnPriceGeneric = {
  encode(
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    marketAddr: EthereumAddress,
    targetRatio: number,
    user: EthereumAddress,
  ): SubData {
    const encodedColl = AbiCoder.encodeParameter('address', collAsset);
    const encodedCollId = AbiCoder.encodeParameter('uint8', collAssetId);
    const encodedDebt = AbiCoder.encodeParameter('address', debtAsset);
    const encodedDebtId = AbiCoder.encodeParameter('uint8', debtAssetId);
    const encodedMarket = AbiCoder.encodeParameter('address', marketAddr);
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const userEncoded = AbiCoder.encodeParameter('address', user);

    return [
      encodedColl,
      encodedCollId,
      encodedDebt,
      encodedDebtId,
      encodedMarket,
      encodedTargetRatio,
      userEncoded,
    ];
  },
  decode(subData: SubData): {
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    marketAddr: EthereumAddress,
    targetRatio: number,
    owner: EthereumAddress,
  } {
    const collAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collAssetId = Number(AbiCoder.decodeParameter('uint8', subData[1]));
    const debtAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const debtAssetId = Number(AbiCoder.decodeParameter('uint8', subData[3]));
    const marketAddr = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;

    const weiRatio = AbiCoder.decodeParameter('uint256', subData[5]) as unknown as string;
    const targetRatio = weiToRatioPercentage(weiRatio);

    const owner = AbiCoder.decodeParameter('address', subData[6]) as unknown as EthereumAddress;

    return {
      collAsset,
      collAssetId,
      debtAsset,
      debtAssetId,
      marketAddr,
      targetRatio,
      owner,
    };
  },
};
export const aaveV3CloseGenericSubData = {
  encode(
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    closeType: CloseStrategyType,
    marketAddr: EthereumAddress,
    user: EthereumAddress,
  ): SubData {
    const encodedColl = AbiCoder.encodeParameter('address', collAsset);
    const encodedCollId = AbiCoder.encodeParameter('uint8', collAssetId);
    const encodedDebt = AbiCoder.encodeParameter('address', debtAsset);
    const encodedDebtId = AbiCoder.encodeParameter('uint8', debtAssetId);
    const encodedCloseType = AbiCoder.encodeParameter('uint8', closeType);
    const encodedMarket = AbiCoder.encodeParameter('address', marketAddr);
    const userEncoded = AbiCoder.encodeParameter('address', user);

    return [
      encodedColl,
      encodedCollId,
      encodedDebt,
      encodedDebtId,
      encodedCloseType,
      encodedMarket,
      userEncoded,
    ];
  },

  decode(subData: SubData): {
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    closeType: CloseStrategyType,
    marketAddr: EthereumAddress,
    owner: EthereumAddress,
  } {
    const collAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collAssetId = Number(AbiCoder.decodeParameter('uint8', subData[1]));
    const debtAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const debtAssetId = Number(AbiCoder.decodeParameter('uint8', subData[3]));
    const closeType = Number(AbiCoder.decodeParameter('uint8', subData[4])) as CloseStrategyType;
    const marketAddr = AbiCoder.decodeParameter('address', subData[5]) as unknown as EthereumAddress;
    const owner = AbiCoder.decodeParameter('address', subData[6]) as unknown as EthereumAddress;

    return {
      collAsset, collAssetId, debtAsset, debtAssetId, closeType, marketAddr, owner,
    };
  },
};
export const aaveV3TsiOptimizedCloseGenericSubData = {
  encode(
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    closeType: CloseStrategyType,
    marketAddr: EthereumAddress,
    user: EthereumAddress,
    tsi: string,
    slippage: string,
  ): SubData {
    const encodedColl = AbiCoder.encodeParameter('address', collAsset);
    const encodedCollId = AbiCoder.encodeParameter('uint16', collAssetId);
    const encodedDebt = AbiCoder.encodeParameter('address', debtAsset);
    const encodedDebtId = AbiCoder.encodeParameter('uint16', debtAssetId);
    const encodedCloseType = AbiCoder.encodeParameter('uint8', closeType);
    const encodedMarket = AbiCoder.encodeParameter('address', marketAddr);
    const encodedUser = AbiCoder.encodeParameter('address', user);
    const encodedTsi = AbiCoder.encodeParameter('uint256', tsi);
    const encodedSlippage = AbiCoder.encodeParameter('uint256', slippage);

    return [
      encodedColl,
      encodedCollId,
      encodedDebt,
      encodedDebtId,
      encodedCloseType,
      encodedMarket,
      encodedUser,
      encodedTsi,
      encodedSlippage,
    ];
  },

  decode(subData: SubData): {
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    closeType: CloseStrategyType,
    marketAddr: EthereumAddress,
    owner: EthereumAddress,
    tsi: string,
    slippage: string,
  } {
    const collAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collAssetId = Number(AbiCoder.decodeParameter('uint16', subData[1]));
    const debtAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const debtAssetId = Number(AbiCoder.decodeParameter('uint16', subData[3]));
    const closeType = Number(AbiCoder.decodeParameter('uint8', subData[4])) as CloseStrategyType;
    const marketAddr = AbiCoder.decodeParameter('address', subData[5]) as unknown as EthereumAddress;
    const owner = AbiCoder.decodeParameter('address', subData[6]) as unknown as EthereumAddress;
    const tsi = AbiCoder.decodeParameter('uint256', subData[7]) as unknown as string;
    const slippage = AbiCoder.decodeParameter('uint256', subData[8]) as unknown as string;

    return {
      collAsset, collAssetId, debtAsset, debtAssetId, closeType, marketAddr, owner, tsi, slippage,
    };
  },
};
export const aaveV3TsiOptimizedLeverageManagementSubData = {
  encode(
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
  ): SubData {
    const encodedColl = AbiCoder.encodeParameter('address', collAsset);
    const encodedCollId = AbiCoder.encodeParameter('uint16', collAssetId);
    const encodedDebt = AbiCoder.encodeParameter('address', debtAsset);
    const encodedDebtId = AbiCoder.encodeParameter('uint16', debtAssetId);
    const encodedMarket = AbiCoder.encodeParameter('address', marketAddr);
    const encodedUser = AbiCoder.encodeParameter('address', user);
    const encodedRatioState = AbiCoder.encodeParameter('uint8', ratioState);
    const encodedMinimumRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(minimumRatio));
    const encodedTargetAmount = AbiCoder.encodeParameter('uint256', targetAmount);
    // Prices of the sell token in the buy token, in 18 decimals
    const encodedMinPrice = AbiCoder.encodeParameter('uint256', new Dec(minPrice.toString()).mul(10 ** 18).floor().toString());
    const encodedMaxPrice = AbiCoder.encodeParameter('uint256', new Dec(maxPrice.toString()).mul(10 ** 18).floor().toString());
    const encodedTsi = AbiCoder.encodeParameter('uint256', tsi);
    const encodedSlippage = AbiCoder.encodeParameter('uint256', slippage);

    return [
      encodedColl,
      encodedCollId,
      encodedDebt,
      encodedDebtId,
      encodedMarket,
      encodedUser,
      encodedRatioState,
      encodedMinimumRatio,
      encodedTargetAmount,
      encodedMinPrice,
      encodedMaxPrice,
      encodedTsi,
      encodedSlippage,
    ];
  },

  decode(subData: SubData): {
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    marketAddr: EthereumAddress,
    owner: EthereumAddress,
    ratioState: RatioState,
    minimumRatio: number,
    targetAmount: string,
    minPrice: string,
    maxPrice: string,
    tsi: string,
    slippage: string,
  } {
    const collAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collAssetId = Number(AbiCoder.decodeParameter('uint16', subData[1]));
    const debtAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const debtAssetId = Number(AbiCoder.decodeParameter('uint16', subData[3]));
    const marketAddr = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;
    const owner = AbiCoder.decodeParameter('address', subData[5]) as unknown as EthereumAddress;
    const ratioState = Number(AbiCoder.decodeParameter('uint8', subData[6])) as RatioState;
    const minimumRatio = weiToRatioPercentage(AbiCoder.decodeParameter('uint256', subData[7]) as unknown as string);
    const targetAmount = AbiCoder.decodeParameter('uint256', subData[8]) as unknown as string;
    const minPrice = new Dec(AbiCoder.decodeParameter('uint256', subData[9]) as unknown as string).div(10 ** 18).toDP(18).toString();
    const maxPrice = new Dec(AbiCoder.decodeParameter('uint256', subData[10]) as unknown as string).div(10 ** 18).toDP(18).toString();
    const tsi = AbiCoder.decodeParameter('uint256', subData[11]) as unknown as string;
    const slippage = AbiCoder.decodeParameter('uint256', subData[12]) as unknown as string;

    return {
      collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, owner, ratioState, minimumRatio, targetAmount, minPrice, maxPrice, tsi, slippage,
    };
  },
};
export const aaveV3CollateralSwitchSubData = {
  encode(
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    marketAddr: EthereumAddress,
    amountToSwitch: string,
    useOnBehalf: boolean = false,
  ): SubData {
    const encodedFromAsset = AbiCoder.encodeParameter('address', fromAsset);
    const encodedFromAssetId = AbiCoder.encodeParameter('uint8', fromAssetId);
    const encodedToAsset = AbiCoder.encodeParameter('address', toAsset);
    const encodedToAssetId = AbiCoder.encodeParameter('uint8', toAssetId);
    const encodedMarketAddr = AbiCoder.encodeParameter('address', marketAddr);
    const encodedAmountToSwitch = AbiCoder.encodeParameter('uint256', amountToSwitch);
    const encodedUseOnBehalf = AbiCoder.encodeParameter('bool', useOnBehalf);

    return [
      encodedFromAsset,
      encodedFromAssetId,
      encodedToAsset,
      encodedToAssetId,
      encodedMarketAddr,
      encodedAmountToSwitch,
      encodedUseOnBehalf,
    ];
  },
  decode(subData: SubData): {
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    marketAddr: EthereumAddress,
    amountToSwitch: string,
  } {
    const fromAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const fromAssetId = Number(AbiCoder.decodeParameter('uint8', subData[1]));
    const toAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const toAssetId = Number(AbiCoder.decodeParameter('uint8', subData[3]));
    const marketAddr = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;
    const amountToSwitch = AbiCoder.decodeParameter('uint256', subData[5]) as unknown as string;

    return {
      fromAsset, fromAssetId, toAsset, toAssetId, marketAddr, amountToSwitch,
    };
  },
};
export const aaveV3GenericFLCollateralSwitchSubData = {
  encode(
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    marketAddr: EthereumAddress,
    amountToSwitch: string,
    user: EthereumAddress,
  ): SubData {
    const encodedFromAsset = AbiCoder.encodeParameter('address', fromAsset);
    const encodedFromAssetId = AbiCoder.encodeParameter('uint16', fromAssetId);
    const encodedToAsset = AbiCoder.encodeParameter('address', toAsset);
    const encodedToAssetId = AbiCoder.encodeParameter('uint16', toAssetId);
    const encodedMarketAddr = AbiCoder.encodeParameter('address', marketAddr);
    const encodedAmountToSwitch = AbiCoder.encodeParameter('uint256', amountToSwitch);
    const encodedUser = AbiCoder.encodeParameter('address', user);

    return [
      encodedFromAsset,
      encodedFromAssetId,
      encodedToAsset,
      encodedToAssetId,
      encodedMarketAddr,
      encodedAmountToSwitch,
      encodedUser,
    ];
  },
  decode(subData: SubData): {
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    marketAddr: EthereumAddress,
    amountToSwitch: string,
    user: EthereumAddress,
  } {
    const fromAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const fromAssetId = Number(AbiCoder.decodeParameter('uint16', subData[1]));
    const toAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const toAssetId = Number(AbiCoder.decodeParameter('uint16', subData[3]));
    const marketAddr = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;
    const amountToSwitch = AbiCoder.decodeParameter('uint256', subData[5]) as unknown as string;
    const user = AbiCoder.decodeParameter('address', subData[6]) as unknown as EthereumAddress;

    return {
      fromAsset, fromAssetId, toAsset, toAssetId, marketAddr, amountToSwitch, user,
    };
  },
};

export const aaveV3DebtSwitchSubData = {
  encode(
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    marketAddr: EthereumAddress,
    amountToSwitch: string,
    user: EthereumAddress,
  ): SubData {
    const encodedFromAsset = AbiCoder.encodeParameter('address', fromAsset);
    const encodedFromAssetId = AbiCoder.encodeParameter('uint8', fromAssetId);
    const encodedToAsset = AbiCoder.encodeParameter('address', toAsset);
    const encodedToAssetId = AbiCoder.encodeParameter('uint8', toAssetId);
    const encodedMarketAddr = AbiCoder.encodeParameter('address', marketAddr);
    const encodedAmountToSwitch = AbiCoder.encodeParameter('uint256', amountToSwitch);
    const encodedUser = AbiCoder.encodeParameter('address', user);

    return [
      encodedFromAsset,
      encodedFromAssetId,
      encodedToAsset,
      encodedToAssetId,
      encodedMarketAddr,
      encodedAmountToSwitch,
      encodedUser,
    ];
  },
  decode(subData: SubData): {
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    marketAddr: EthereumAddress,
    amountToSwitch: string,
    user: EthereumAddress,
  } {
    const fromAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const fromAssetId = Number(AbiCoder.decodeParameter('uint8', subData[1]));
    const toAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const toAssetId = Number(AbiCoder.decodeParameter('uint8', subData[3]));
    const marketAddr = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;
    const amountToSwitch = AbiCoder.decodeParameter('uint256', subData[5]) as unknown as string;
    const user = AbiCoder.decodeParameter('address', subData[6]) as unknown as EthereumAddress;

    return {
      fromAsset, fromAssetId, toAsset, toAssetId, marketAddr, amountToSwitch, user,
    };
  },
};
export const aaveV3QuotePriceSubData = {
  encode(
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    nullAddress: EthereumAddress = ZERO_ADDRESS,
  ): SubData {
    const encodedColl = AbiCoder.encodeParameter('address', collAsset);
    const encodedCollId = AbiCoder.encodeParameter('uint8', collAssetId);

    const encodedDebt = AbiCoder.encodeParameter('address', debtAsset);
    const encodedDebtId = AbiCoder.encodeParameter('uint8', debtAssetId);

    const encodedNullAddress = AbiCoder.encodeParameter('address', nullAddress);

    return [encodedColl, encodedCollId, encodedDebt, encodedDebtId, encodedNullAddress];
  },
  decode(subData: SubData): { collAsset: EthereumAddress, collAssetId: number, debtAsset: EthereumAddress, debtAssetId: number } {
    const collAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collAssetId = Number(AbiCoder.decodeParameter('uint8', subData[1]));

    const debtAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const debtAssetId = Number(AbiCoder.decodeParameter('uint8', subData[3]));

    return {
      collAsset, collAssetId, debtAsset, debtAssetId,
    };
  },
};
export const aaveV3LeverageManagementOnPriceSubData = {
  encode(
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    marketAddr: EthereumAddress,
    targetRatio: number,
  ): SubData {
    const encodedColl = AbiCoder.encodeParameter('address', collAsset);
    const encodedCollId = AbiCoder.encodeParameter('uint8', collAssetId);
    const encodedDebt = AbiCoder.encodeParameter('address', debtAsset);
    const encodedDebtId = AbiCoder.encodeParameter('uint8', debtAssetId);
    const encodedMarket = AbiCoder.encodeParameter('address', marketAddr);
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const useOnBehalfEncoded = AbiCoder.encodeParameter('bool', false);

    return [
      encodedColl,
      encodedCollId,
      encodedDebt,
      encodedDebtId,
      encodedMarket,
      encodedTargetRatio,
      useOnBehalfEncoded,
    ];
  },
  decode(subData: SubData): {
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    marketAddr: EthereumAddress,
    targetRatio: number,
  } {
    const collAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collAssetId = Number(AbiCoder.decodeParameter('uint8', subData[1]));
    const debtAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const debtAssetId = Number(AbiCoder.decodeParameter('uint8', subData[3]));
    const marketAddr = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;

    const weiRatio = AbiCoder.decodeParameter('uint256', subData[5]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);

    return {
      collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, targetRatio,
    };
  },
};

/**
 *      ___           ___   ____    ____  _______    ____    ____  _  _
    /   \         /   \  \   \  /   / |   ____|   \   \  /   / | || |
   /  ^  \       /  ^  \  \   \/   /  |  |__       \   \/   /  | || |_
  /  /_\  \     /  /_\  \  \      /   |   __|       \      /   |__   _|
 /  _____  \   /  _____  \  \    /    |  |____       \    /       | |
/__/     \__\ /__/     \__\  \__/     |_______|       \__/        |_|
 */

export const aaveV4LeverageManagementSubData = {
  encode: (
    spoke: EthereumAddress,
    owner: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
  ) => {
    const spokeEncoded = AbiCoder.encodeParameter('address', spoke);
    const ownerEncoded = AbiCoder.encodeParameter('address', owner);
    const ratioStateEncoded = AbiCoder.encodeParameter('uint8', ratioState);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    // Add two empty slots for future addons (e.g tsi or slippage settings)
    return [
      spokeEncoded,
      ownerEncoded,
      ratioStateEncoded,
      targetRatioEncoded,
      EMPTY_SLOT,
      EMPTY_SLOT,
    ];
  },
  decode: (subData: SubData) => {
    const spoke = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const owner = AbiCoder.decodeParameter('address', subData[1]) as unknown as EthereumAddress;
    const ratioState = Number(AbiCoder.decodeParameter('uint8', subData[2])) as RatioState;
    const targetRatio = weiToRatioPercentage(AbiCoder.decodeParameter('uint256', subData[3]) as any as string);
    return {
      spoke, owner, ratioState, targetRatio,
    };
  },
};

export const aaveV4LiquidationProtectionSubData = aaveV4LeverageManagementSubData;

export const aaveV4LeverageManagementOnPriceSubData = {
  encode: (
    spoke: EthereumAddress,
    owner: EthereumAddress,
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    ratioState: RatioState,
    targetRatio: number,
  ) => {
    const spokeEncoded = AbiCoder.encodeParameter('address', spoke);
    const ownerEncoded = AbiCoder.encodeParameter('address', owner);
    const collAssetEncoded = AbiCoder.encodeParameter('address', collAsset);
    const collAssetIdEncoded = AbiCoder.encodeParameter('uint256', collAssetId);
    const debtAssetEncoded = AbiCoder.encodeParameter('address', debtAsset);
    const debtAssetIdEncoded = AbiCoder.encodeParameter('uint256', debtAssetId);
    const ratioStateEncoded = AbiCoder.encodeParameter('uint8', ratioState);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    // Add two empty slots for future addons (e.g tsi or slippage settings)
    return [
      spokeEncoded,
      ownerEncoded,
      collAssetEncoded,
      collAssetIdEncoded,
      debtAssetEncoded,
      debtAssetIdEncoded,
      ratioStateEncoded,
      targetRatioEncoded,
      EMPTY_SLOT,
      EMPTY_SLOT,
    ];
  },
  decode: (subData: SubData) => {
    const spoke = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const owner = AbiCoder.decodeParameter('address', subData[1]) as unknown as EthereumAddress;
    const collAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const collAssetId = Number(AbiCoder.decodeParameter('uint256', subData[3]));
    const debtAsset = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;
    const debtAssetId = Number(AbiCoder.decodeParameter('uint256', subData[5]));
    const ratioState = Number(AbiCoder.decodeParameter('uint8', subData[6])) as RatioState;
    const targetRatio = weiToRatioPercentage(AbiCoder.decodeParameter('uint256', subData[7]) as any as string);
    return {
      spoke, owner, collAsset, collAssetId, debtAsset, debtAssetId, ratioState, targetRatio,
    };
  },
};
export const aaveV4CloseSubData = {
  encode: (
    spoke: EthereumAddress,
    owner: EthereumAddress,
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    closeType: CloseStrategyType,
  ) => {
    const spokeEncoded = AbiCoder.encodeParameter('address', spoke);
    const ownerEncoded = AbiCoder.encodeParameter('address', owner);
    const collAssetEncoded = AbiCoder.encodeParameter('address', collAsset);
    const collAssetIdEncoded = AbiCoder.encodeParameter('uint256', collAssetId);
    const debtAssetEncoded = AbiCoder.encodeParameter('address', debtAsset);
    const debtAssetIdEncoded = AbiCoder.encodeParameter('uint256', debtAssetId);
    const closeTypeEncoded = AbiCoder.encodeParameter('uint8', closeType);
    // Add two empty slots for future addons (e.g tsi or slippage settings)
    return [
      spokeEncoded,
      ownerEncoded,
      collAssetEncoded,
      collAssetIdEncoded,
      debtAssetEncoded,
      debtAssetIdEncoded,
      closeTypeEncoded,
      EMPTY_SLOT,
      EMPTY_SLOT,
    ];
  },
  decode: (subData: SubData) => {
    const spoke = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const owner = AbiCoder.decodeParameter('address', subData[1]) as unknown as EthereumAddress;
    const collAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const collAssetId = Number(AbiCoder.decodeParameter('uint256', subData[3]));
    const debtAsset = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;
    const debtAssetId = Number(AbiCoder.decodeParameter('uint256', subData[5]));
    const closeType = Number(AbiCoder.decodeParameter('uint8', subData[6])) as CloseStrategyType;
    return {
      spoke, owner, collAsset, collAssetId, debtAsset, debtAssetId, closeType,
    };
  },
};
export const aaveV4CollateralSwitchSubData = {
  encode: (
    spoke: EthereumAddress,
    owner: EthereumAddress,
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    amountToSwitch: string,
  ) => {
    const spokeEncoded = AbiCoder.encodeParameter('address', spoke);
    const ownerEncoded = AbiCoder.encodeParameter('address', owner);
    const fromAssetEncoded = AbiCoder.encodeParameter('address', fromAsset);
    const fromAssetIdEncoded = AbiCoder.encodeParameter('uint256', fromAssetId);
    const toAssetEncoded = AbiCoder.encodeParameter('address', toAsset);
    const toAssetIdEncoded = AbiCoder.encodeParameter('uint256', toAssetId);
    const amountToSwitchEncoded = AbiCoder.encodeParameter('uint256', amountToSwitch);
    // Add two empty slots for future addons (e.g tsi or slippage settings)
    return [
      spokeEncoded,
      ownerEncoded,
      fromAssetEncoded,
      fromAssetIdEncoded,
      toAssetEncoded,
      toAssetIdEncoded,
      amountToSwitchEncoded,
      EMPTY_SLOT,
      EMPTY_SLOT,
    ];
  },
  decode: (subData: SubData) => {
    const spoke = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const owner = AbiCoder.decodeParameter('address', subData[1]) as unknown as EthereumAddress;
    const fromAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const fromAssetId = Number(AbiCoder.decodeParameter('uint256', subData[3]));
    const toAsset = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;
    const toAssetId = Number(AbiCoder.decodeParameter('uint256', subData[5]));
    const amountToSwitch = AbiCoder.decodeParameter('uint256', subData[6]) as any as string;
    return {
      spoke, owner, fromAsset, fromAssetId, toAsset, toAssetId, amountToSwitch,
    };
  },
};

/**
  ______   ______   .___  ___. .______      ____    ____  ___
 /      | /  __  \  |   \/   | |   _  \     \   \  /   / |__ \
|  ,----'|  |  |  | |  \  /  | |  |_)  |     \   \/   /     ) |
|  |     |  |  |  | |  |\/|  | |   ___/       \      /     / /
|  `----.|  `--'  | |  |  |  | |  |            \    /     / /_
 \______| \______/  |__|  |__| | _|             \__/     |____|
 */
export const legacyCompoundV2LeverageManagementSubData = {
  decode(subData: SubData): { targetRatio: number } {
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[0]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);

    return { targetRatio };
  },
};
export const compoundV2LeverageManagementSubData = {
  encode(
    targetRatio: number,
    ratioState: RatioState,
  ): SubData {
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const encodedRatioState = AbiCoder.encodeParameter('uint8', ratioState);

    const isBoost = ratioState === RatioState.OVER;

    if (isBoost) {
      const enableAsCollEncoded = AbiCoder.encodeParameter('uint256', 1);
      return [encodedTargetRatio, encodedRatioState, enableAsCollEncoded];
    }

    return [encodedTargetRatio, encodedRatioState];
  },
  decode(subData: SubData): { targetRatio: number, ratioState: RatioState } {
    const targetRatio = weiToRatioPercentage(AbiCoder.decodeParameter('uint256', subData[0]) as any as string);
    const ratioState = AbiCoder.decodeParameter('uint8', subData[1]) as any as RatioState;

    return { targetRatio, ratioState };
  },
};

/**
  ______   ______   .___  ___. .______      ____    ____  ____
 /      | /  __  \  |   \/   | |   _  \     \   \  /   / |___ \
|  ,----'|  |  |  | |  \  /  | |  |_)  |     \   \/   /    __) |
|  |     |  |  |  | |  |\/|  | |   ___/       \      /    |__ <
|  `----.|  `--'  | |  |  |  | |  |            \    /     ___) |
 \______| \______/  |__|  |__| | _|             \__/     |____/
 */

export const compoundV3LeverageManagementSubData = {
  encode(
    market: EthereumAddress,
    baseToken: EthereumAddress,
    targetRatio: number,
    ratioState: RatioState,
  ): SubData {
    const encodedMarket = AbiCoder.encodeParameter('address', market);
    const encodedBaseToken = AbiCoder.encodeParameter('address', baseToken);
    const encodedRatioState = AbiCoder.encodeParameter('uint8', ratioState);
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    return [encodedMarket, encodedBaseToken, encodedRatioState, encodedTargetRatio];
  },
  decode(subData: SubData): { market: EthereumAddress, baseToken: EthereumAddress, targetRatio: number, ratioState: RatioState } {
    const market = AbiCoder.decodeParameter('address', subData[0]) as any as EthereumAddress;
    const baseToken = AbiCoder.decodeParameter('address', subData[1]) as any as EthereumAddress;
    const ratioState = AbiCoder.decodeParameter('uint8', subData[2]) as any as RatioState;
    const targetRatio = weiToRatioPercentage(AbiCoder.decodeParameter('uint256', subData[3]) as any as string);

    return {
      market, baseToken, targetRatio, ratioState,
    };
  },
};

export const compoundV3LiquidationProtectionSubData = compoundV3LeverageManagementSubData;

export const compoundV3LeverageManagementOnPriceSubData = {
  encode(
    market: EthereumAddress,
    collToken: EthereumAddress,
    baseToken: EthereumAddress,
    targetRatio: number,
    ratioState: RatioState,
    user: EthereumAddress,
  ): SubData {
    const marketEncoded = AbiCoder.encodeParameter('address', market);
    const collTokenEncoded = AbiCoder.encodeParameter('address', collToken);
    const baseTokenEncoded = AbiCoder.encodeParameter('address', baseToken);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const ratioStateEncoded = AbiCoder.encodeParameter('uint8', ratioState);
    const userEncoded = AbiCoder.encodeParameter('address', user);

    return [
      marketEncoded,
      collTokenEncoded,
      baseTokenEncoded,
      targetRatioEncoded,
      ratioStateEncoded,
      userEncoded,
    ];
  },
  decode(subData: SubData): {
    market: EthereumAddress,
    collToken: EthereumAddress,
    baseToken: EthereumAddress,
    targetRatio: number,
    ratioState: RatioState,
    owner: EthereumAddress,
  } {
    const market = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collToken = AbiCoder.decodeParameter('address', subData[1]) as unknown as EthereumAddress;
    const baseToken = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[3]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);
    const ratioState = Number(AbiCoder.decodeParameter('uint8', subData[4])) as any as RatioState;
    const owner = AbiCoder.decodeParameter('address', subData[5]) as unknown as EthereumAddress;

    return {
      market, collToken, baseToken, targetRatio, ratioState, owner,
    };
  },
};
export const compoundV3CloseSubData = {
  encode(
    market: EthereumAddress,
    collToken: EthereumAddress,
    baseToken: EthereumAddress,
    closeType: CloseStrategyType,
    user: EthereumAddress,
  ): SubData {
    const marketEncoded = AbiCoder.encodeParameter('address', market);
    const collTokenEncoded = AbiCoder.encodeParameter('address', collToken);
    const baseTokenEncoded = AbiCoder.encodeParameter('address', baseToken);
    const closeTypeEncoded = AbiCoder.encodeParameter('uint8', closeType);
    const userEncoded = AbiCoder.encodeParameter('address', user);

    return [
      marketEncoded,
      collTokenEncoded,
      baseTokenEncoded,
      closeTypeEncoded,
      userEncoded,
    ];
  },
  decode(subData: SubData): {
    market: EthereumAddress,
    collToken: EthereumAddress,
    baseToken: EthereumAddress,
    closeType: CloseStrategyType,
    owner: EthereumAddress,
  } {
    const market = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collToken = AbiCoder.decodeParameter('address', subData[1]) as unknown as EthereumAddress;
    const baseToken = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const closeType = Number(AbiCoder.decodeParameter('uint8', subData[3])) as CloseStrategyType;
    const owner = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;

    return {
      market, collToken, baseToken, closeType, owner,
    };
  },
};

/**
 __________   ___   ______  __    __       ___      .__   __.   _______  _______
|   ____\  \ /  /  /      ||  |  |  |     /   \     |  \ |  |  /  _____||   ____|
|  |__   \  V  /  |  ,----'|  |__|  |    /  ^  \    |   \|  | |  |  __  |  |__
|   __|   >   <   |  |     |   __   |   /  /_\  \   |  . `  | |  | |_ | |   __|
|  |____ /  .  \  |  `----.|  |  |  |  /  _____  \  |  |\   | |  |__| | |  |____
|_______/__/ \__\  \______||__|  |__| /__/     \__\ |__| \__|  \______| |_______|
 */
export const exchangeDcaSubData = {
  encode: (fromToken: EthereumAddress, toToken: EthereumAddress, amount: string, interval: number) : SubData => {
    const sellTokenEncoded = AbiCoder.encodeParameter('address', fromToken);
    const buyTokenEncoded = AbiCoder.encodeParameter('address', toToken);
    const amountEncoded = AbiCoder.encodeParameter('uint256', amount);
    const intervalEncoded = AbiCoder.encodeParameter('uint256', interval);

    return [sellTokenEncoded, buyTokenEncoded, amountEncoded, intervalEncoded];
  },
  decode: (subData: SubData, chainId: ChainId) => {
    const fromToken = AbiCoder.decodeParameter('address', subData[0])!.toString();
    const toToken = AbiCoder.decodeParameter('address', subData[1])!.toString();
    const amount = assetAmountInEth(AbiCoder.decodeParameter('uint256', subData[2])!.toString(), getAssetInfoByAddress(fromToken, chainId).symbol);
    const interval = AbiCoder.decodeParameter('uint256', subData[3])!.toString();
    return {
      fromToken,
      toToken,
      amount,
      interval,
    };
  },
};
export const legacyExchangeLimitOrderSubData = {
  decode: (subData: SubData, chainId: ChainId) => {
    const fromToken = AbiCoder.decodeParameter('address', subData[0])!.toString();
    const toToken = AbiCoder.decodeParameter('address', subData[1])!.toString();
    const amount = assetAmountInEth(AbiCoder.decodeParameter('uint256', subData[2])!.toString(), getAssetInfoByAddress(fromToken, chainId).symbol);
    return { fromToken, toToken, amount };
  },
};
export const exchangeLimitOrderSubData = {
  encode(fromToken: EthereumAddress, toToken: EthereumAddress, amount: string): SubData {
    return [
      AbiCoder.encodeParameter('address', fromToken),
      AbiCoder.encodeParameter('address', toToken),
      AbiCoder.encodeParameter('uint256', amount),
    ];
  },
  decode: (subData: SubData, chainId: ChainId) => {
    const fromToken = AbiCoder.decodeParameter('address', subData[0])!.toString();
    const toToken = AbiCoder.decodeParameter('address', subData[1])!.toString();
    const amount = assetAmountInEth(AbiCoder.decodeParameter('uint256', subData[2])!.toString(), getAssetInfoByAddress(fromToken, chainId).symbol);
    return { fromToken, toToken, amount };
  },
};

/**
     _______..______      ___      .______       __  ___
    /       ||   _  \    /   \     |   _  \     |  |/  /
   |   (----`|  |_)  |  /  ^  \    |  |_)  |    |  '  /
    \   \    |   ___/  /  /_\  \   |      /     |    <
.----)   |   |  |     /  _____  \  |  |\  \----.|  .  \
|_______/    | _|    /__/     \__\ | _| `._____||__|\__\
 */
export const legacySparkLeverageManagementSubData = {
  decode(subData: SubData): { targetRatio: number } {
    const ratioWei = AbiCoder.decodeParameter('uint256', subData[0]) as any as string;
    const targetRatio = weiToRatioPercentage(ratioWei);

    return { targetRatio };
  },
};

export const sparkLeverageManagementSubData = {
  encode(
    targetRatio: number,
    ratioState: RatioState,
  ): SubData {
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const encodedRatioState = AbiCoder.encodeParameter('uint8', ratioState);

    const encodedUseDefaultMarket = AbiCoder.encodeParameter('bool', true);
    const encodedUseOnBehalf = AbiCoder.encodeParameter('bool', false);
    return [encodedTargetRatio, encodedRatioState, encodedUseDefaultMarket, encodedUseOnBehalf];
  },
  decode(subData: SubData): { targetRatio: number, ratioState: RatioState } {
    const targetRatio = weiToRatioPercentage(AbiCoder.decodeParameter('uint256', subData[0]) as any as string);
    const ratioState = AbiCoder.decodeParameter('uint8', subData[1]) as any as RatioState;

    return { targetRatio, ratioState };
  },
};

export const sparkLiquidationProtectionSubData = sparkLeverageManagementSubData;

export const sparkGenericLeverageManagementSubData = {
  encode(
    targetRatio: number,
    ratioState: RatioState,
    market: EthereumAddress,
    user: EthereumAddress,
  ): SubData {
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const encodedRatioState = AbiCoder.encodeParameter('uint8', ratioState);
    const encodedMarket = AbiCoder.encodeParameter('address', market);
    const encodedUser = AbiCoder.encodeParameter('address', user);
    return [encodedTargetRatio, encodedRatioState, encodedMarket, encodedUser];
  },
  decode(subData: SubData): { targetRatio: number, ratioState: RatioState } {
    const targetRatio = weiToRatioPercentage(String(AbiCoder.decodeParameter('uint256', subData[0])));
    const ratioState = Number(AbiCoder.decodeParameter('uint8', subData[1])) as RatioState;
    return { targetRatio, ratioState };
  },
};

export const sparkGenericLiquidationProtectionSubData = sparkGenericLeverageManagementSubData;

export const sparkCloseGenericSubData = {
  encode(
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    closeType: CloseStrategyType,
    marketAddr: EthereumAddress,
    user: EthereumAddress,
  ): SubData {
    const encodedColl = AbiCoder.encodeParameter('address', collAsset);
    const encodedCollId = AbiCoder.encodeParameter('uint8', collAssetId);
    const encodedDebt = AbiCoder.encodeParameter('address', debtAsset);
    const encodedDebtId = AbiCoder.encodeParameter('uint8', debtAssetId);
    const encodedCloseType = AbiCoder.encodeParameter('uint8', closeType);
    const encodedMarket = AbiCoder.encodeParameter('address', marketAddr);
    const userEncoded = AbiCoder.encodeParameter('address', user);

    return [
      encodedColl,
      encodedCollId,
      encodedDebt,
      encodedDebtId,
      encodedCloseType,
      encodedMarket,
      userEncoded,
    ];
  },

  decode(subData: SubData): {
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    closeType: CloseStrategyType,
    marketAddr: EthereumAddress,
    owner: EthereumAddress,
  } {
    const collAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collAssetId = Number(AbiCoder.decodeParameter('uint8', subData[1]));
    const debtAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const debtAssetId = Number(AbiCoder.decodeParameter('uint8', subData[3]));
    const closeType = Number(AbiCoder.decodeParameter('uint8', subData[4])) as CloseStrategyType;
    const marketAddr = AbiCoder.decodeParameter('address', subData[5]) as unknown as EthereumAddress;
    const owner = AbiCoder.decodeParameter('address', subData[6]) as unknown as EthereumAddress;

    return {
      collAsset, collAssetId, debtAsset, debtAssetId, closeType, marketAddr, owner,
    };
  },
};
export const sparkLeverageManagementOnPriceSubData = {
  encode(
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    marketAddr: EthereumAddress,
    targetRatio: number,
  ): SubData {
    const encodedColl = AbiCoder.encodeParameter('address', collAsset);
    const encodedCollId = AbiCoder.encodeParameter('uint16', collAssetId);
    const encodedDebt = AbiCoder.encodeParameter('address', debtAsset);
    const encodedDebtId = AbiCoder.encodeParameter('uint16', debtAssetId);
    const encodedMarket = AbiCoder.encodeParameter('address', marketAddr);
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const useOnBehalfEncoded = AbiCoder.encodeParameter('bool', false);
    return [encodedColl, encodedCollId, encodedDebt, encodedDebtId, encodedMarket, encodedTargetRatio, useOnBehalfEncoded];
  },
  decode(subData: SubData): {
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    marketAddr: EthereumAddress,
    targetRatio: number,
  } {
    const collAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collAssetId = Number(AbiCoder.decodeParameter('uint16', subData[1]));
    const debtAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const debtAssetId = Number(AbiCoder.decodeParameter('uint16', subData[3]));
    const marketAddr = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[5]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);
    return {
      collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, targetRatio,
    };
  },
};
export const sparkLeverageManagementOnPriceGenericSubData = {
  encode(
    collAsset: EthereumAddress,
    collAssetId: number,
    debtAsset: EthereumAddress,
    debtAssetId: number,
    marketAddr: EthereumAddress,
    targetRatio: number,
    user: EthereumAddress,
  ): SubData {
    const encodedColl = AbiCoder.encodeParameter('address', collAsset);
    const encodedCollId = AbiCoder.encodeParameter('uint16', collAssetId);
    const encodedDebt = AbiCoder.encodeParameter('address', debtAsset);
    const encodedDebtId = AbiCoder.encodeParameter('uint16', debtAssetId);
    const encodedMarket = AbiCoder.encodeParameter('address', marketAddr);
    const encodedTargetRatio = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const encodedUser = AbiCoder.encodeParameter('address', user);
    return [
      encodedColl, encodedCollId, encodedDebt, encodedDebtId,
      encodedMarket, encodedTargetRatio, encodedUser,
    ];
  },
  decode(subData: SubData) {
    const collAsset = AbiCoder.decodeParameter('address', subData[0]) as any as EthereumAddress;
    const collAssetId = Number(AbiCoder.decodeParameter('uint16', subData[1]));
    const debtAsset = AbiCoder.decodeParameter('address', subData[2]) as any as EthereumAddress;
    const debtAssetId = Number(AbiCoder.decodeParameter('uint16', subData[3]));
    const marketAddr = AbiCoder.decodeParameter('address', subData[4]) as any as EthereumAddress;
    const targetRatio = weiToRatioPercentage(String(AbiCoder.decodeParameter('uint256', subData[5])));
    const user = AbiCoder.decodeParameter('address', subData[6]) as any as EthereumAddress;
    return {
      collAsset, collAssetId, debtAsset, debtAssetId, marketAddr, targetRatio, user,
    };
  },
};
export const sparkCollateralSwitchSubData = {
  encode(
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    marketAddr: EthereumAddress,
    amountToSwitch: string,
    useOnBehalf: boolean = false,
  ): SubData {
    const encodedFromAsset = AbiCoder.encodeParameter('address', fromAsset);
    const encodedFromAssetId = AbiCoder.encodeParameter('uint8', fromAssetId);
    const encodedToAsset = AbiCoder.encodeParameter('address', toAsset);
    const encodedToAssetId = AbiCoder.encodeParameter('uint8', toAssetId);
    const encodedMarketAddr = AbiCoder.encodeParameter('address', marketAddr);
    const encodedAmountToSwitch = AbiCoder.encodeParameter('uint256', amountToSwitch);
    const encodedUseOnBehalf = AbiCoder.encodeParameter('bool', useOnBehalf);

    return [
      encodedFromAsset,
      encodedFromAssetId,
      encodedToAsset,
      encodedToAssetId,
      encodedMarketAddr,
      encodedAmountToSwitch,
      encodedUseOnBehalf,
    ];
  },
  decode(subData: SubData): {
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    marketAddr: EthereumAddress,
    amountToSwitch: string,
  } {
    const fromAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const fromAssetId = Number(AbiCoder.decodeParameter('uint8', subData[1]));
    const toAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const toAssetId = Number(AbiCoder.decodeParameter('uint8', subData[3]));
    const marketAddr = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;
    const amountToSwitch = AbiCoder.decodeParameter('uint256', subData[5]) as unknown as string;

    return {
      fromAsset, fromAssetId, toAsset, toAssetId, marketAddr, amountToSwitch,
    };
  },
};

export const sparkGenericFLCollateralSwitchSubData = {
  encode(
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    marketAddr: EthereumAddress,
    amountToSwitch: string,
    user: EthereumAddress,
  ): SubData {
    const encodedFromAsset = AbiCoder.encodeParameter('address', fromAsset);
    const encodedFromAssetId = AbiCoder.encodeParameter('uint16', fromAssetId);
    const encodedToAsset = AbiCoder.encodeParameter('address', toAsset);
    const encodedToAssetId = AbiCoder.encodeParameter('uint16', toAssetId);
    const encodedMarketAddr = AbiCoder.encodeParameter('address', marketAddr);
    const encodedAmountToSwitch = AbiCoder.encodeParameter('uint256', amountToSwitch);
    const encodedUser = AbiCoder.encodeParameter('address', user);

    return [
      encodedFromAsset,
      encodedFromAssetId,
      encodedToAsset,
      encodedToAssetId,
      encodedMarketAddr,
      encodedAmountToSwitch,
      encodedUser,
    ];
  },
  decode(subData: SubData): {
    fromAsset: EthereumAddress,
    fromAssetId: number,
    toAsset: EthereumAddress,
    toAssetId: number,
    marketAddr: EthereumAddress,
    amountToSwitch: string,
    user: EthereumAddress,
  } {
    const fromAsset = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const fromAssetId = Number(AbiCoder.decodeParameter('uint16', subData[1]));
    const toAsset = AbiCoder.decodeParameter('address', subData[2]) as unknown as EthereumAddress;
    const toAssetId = Number(AbiCoder.decodeParameter('uint16', subData[3]));
    const marketAddr = AbiCoder.decodeParameter('address', subData[4]) as unknown as EthereumAddress;
    const amountToSwitch = AbiCoder.decodeParameter('uint256', subData[5]) as unknown as string;
    const user = AbiCoder.decodeParameter('address', subData[6]) as unknown as EthereumAddress;

    return {
      fromAsset, fromAssetId, toAsset, toAssetId, marketAddr, amountToSwitch, user,
    };
  },
};


/**
  ______ .______     ____    ____  __    __       _______. _______
 /      ||   _  \    \   \  /   / |  |  |  |     /       ||       \
|  ,----'|  |_)  |    \   \/   /  |  |  |  |    |   (----`|  .--.  |
|  |     |      /      \      /   |  |  |  |     \   \    |  |  |  |
|  `----.|  |\  \----.  \    /    |  `--'  | .----)   |   |  '--'  |
 \______|| _| `._____|   \__/      \______/  |_______/    |_______/
 */
export const crvUSDLeverageManagementSubData = {
  encode: (
    controllerAddr: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
    collTokenAddr: EthereumAddress,
    crvUSDAddr: EthereumAddress,
  ) => {
    const controllerAddrEncoded = AbiCoder.encodeParameter('address', controllerAddr);
    const ratioStateEncoded = AbiCoder.encodeParameter('uint8', ratioState);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const collTokenAddrEncoded = AbiCoder.encodeParameter('address', collTokenAddr);
    const crvUSDAddrEncoded = AbiCoder.encodeParameter('address', crvUSDAddr);
    return [controllerAddrEncoded, ratioStateEncoded, targetRatioEncoded, collTokenAddrEncoded, crvUSDAddrEncoded];
  },
  decode: (subData: SubData) => {
    const controller = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[2]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);

    return { controller, targetRatio };
  },
};
export const crvUSDPaybackSubData = {
  encode: (
    controllerAddr: EthereumAddress,
    addressToPullTokensFrom: EthereumAddress,
    positionOwner: EthereumAddress,
    paybackAmount: string,
    crvUSDAddr: EthereumAddress,
  ) => {
    const controllerAddrEncoded = AbiCoder.encodeParameter('address', controllerAddr);
    const addressToPullTokensFromEncoded = AbiCoder.encodeParameter('address', addressToPullTokensFrom);
    const positionOwnerEncoded = AbiCoder.encodeParameter('address', positionOwner);
    const paybackAmountEncoded = AbiCoder.encodeParameter('uint256', toWei(paybackAmount, 'ether'));
    const crvUSDAddrEncoded = AbiCoder.encodeParameter('address', crvUSDAddr);
    return [
      controllerAddrEncoded,
      addressToPullTokensFromEncoded,
      positionOwnerEncoded,
      paybackAmountEncoded,
      crvUSDAddrEncoded,
    ];
  },
  decode: (subData: SubData) => {
    const controller = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const addressToPullTokensFrom = AbiCoder.decodeParameter('address', subData[1]) as any as EthereumAddress;
    const positionOwner = AbiCoder.decodeParameter('address', subData[2]) as any as EthereumAddress;
    const weiPaybackAmount = AbiCoder.decodeParameter('uint256', subData[3]) as any as string;
    const paybackAmount = fromWei(weiPaybackAmount, 'ether');
    return {
      controller,
      addressToPullTokensFrom,
      positionOwner,
      paybackAmount,
    };
  },
};

/**
.___  ___.   ______   .______      .______    __    __    ______
|   \/   |  /  __  \  |   _  \     |   _  \  |  |  |  |  /  __  \
|  \  /  | |  |  |  | |  |_)  |    |  |_)  | |  |__|  | |  |  |  |
|  |\/|  | |  |  |  | |      /     |   ___/  |   __   | |  |  |  |
|  |  |  | |  `--'  | |  |\  \----.|  |      |  |  |  | |  `--'  |
|__|  |__|  \______/  | _| `._____|| _|      |__|  |__|  \______/
 */

export const morphoBlueLeverageManagementSubData = {
  encode: (
    loanToken: EthereumAddress,
    collToken: EthereumAddress,
    oracle: EthereumAddress,
    irm: EthereumAddress,
    lltv: string,
    ratioState: RatioState,
    targetRatio: number,
    user: EthereumAddress,
    isEOA: boolean,
  ) => {
    const loanTokenEncoded = AbiCoder.encodeParameter('address', loanToken);
    const collTokenEncoded = AbiCoder.encodeParameter('address', collToken);
    const oracleEncoded = AbiCoder.encodeParameter('address', oracle);
    const irmEncoded = AbiCoder.encodeParameter('address', irm);
    const lltvEncoded = AbiCoder.encodeParameter('uint256', lltv);
    const ratioStateEncoded = AbiCoder.encodeParameter('uint8', ratioState);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const userEncoded = AbiCoder.encodeParameter('address', user);
    const isEOAEncoded = AbiCoder.encodeParameter('bool', isEOA);
    return [loanTokenEncoded, collTokenEncoded, oracleEncoded, irmEncoded, lltvEncoded, ratioStateEncoded, targetRatioEncoded, userEncoded, isEOAEncoded];
  },
  decode: (subData: SubData) => {
    const loanToken = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collToken = AbiCoder.decodeParameter('address', subData[1]) as any as EthereumAddress;
    const oracle = AbiCoder.decodeParameter('address', subData[2]) as any as EthereumAddress;
    const irm = AbiCoder.decodeParameter('address', subData[3]) as any as EthereumAddress;
    const lltv = AbiCoder.decodeParameter('uint256', subData[4]) as any as EthereumAddress;
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[6]) as any as EthereumAddress;
    const user = AbiCoder.decodeParameter('address', subData[7]) as any as EthereumAddress;
    const targetRatio = weiToRatioPercentage(weiRatio);

    return {
      loanToken,
      collToken,
      oracle,
      irm,
      lltv,
      user,
      targetRatio,
    };
  },
};

export const morphoBlueLiquidationProtectionSubData = morphoBlueLeverageManagementSubData;

export const morphoBlueLeverageManagementOnPriceSubData = {
  encode(
    loanToken: EthereumAddress,
    collToken: EthereumAddress,
    oracle: EthereumAddress,
    irm: EthereumAddress,
    lltv: string,
    targetRatio: number,
    user: EthereumAddress,
  ): SubData {
    const loanTokenEncoded = AbiCoder.encodeParameter('address', loanToken);
    const collTokenEncoded = AbiCoder.encodeParameter('address', collToken);
    const oracleEncoded = AbiCoder.encodeParameter('address', oracle);
    const irmEncoded = AbiCoder.encodeParameter('address', irm);
    const lltvEncoded = AbiCoder.encodeParameter('uint256', lltv);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const userEncoded = AbiCoder.encodeParameter('address', user);
    return [loanTokenEncoded, collTokenEncoded, oracleEncoded, irmEncoded, lltvEncoded, targetRatioEncoded, userEncoded];
  },
  decode(subData: SubData) {
    const loanToken = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collToken = AbiCoder.decodeParameter('address', subData[1]) as any as EthereumAddress;
    const oracle = AbiCoder.decodeParameter('address', subData[2]) as any as EthereumAddress;
    const irm = AbiCoder.decodeParameter('address', subData[3]) as any as EthereumAddress;
    const lltv = AbiCoder.decodeParameter('uint256', subData[4]) as any as EthereumAddress;
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[5]) as any as EthereumAddress;
    const targetRatio = weiToRatioPercentage(weiRatio);
    const user = AbiCoder.decodeParameter('address', subData[6]) as any as EthereumAddress;

    return {
      loanToken,
      collToken,
      oracle,
      irm,
      lltv,
      targetRatio,
      user,
    };
  },
};
export const morphoBlueCloseOnPriceSubData = {
  encode(
    loanToken: EthereumAddress,
    collToken: EthereumAddress,
    oracle: EthereumAddress,
    irm: EthereumAddress,
    lltv: string,
    user: EthereumAddress,
    closeType: CloseStrategyType,
  ): SubData {
    const loanTokenEncoded = AbiCoder.encodeParameter('address', loanToken);
    const collTokenEncoded = AbiCoder.encodeParameter('address', collToken);
    const oracleEncoded = AbiCoder.encodeParameter('address', oracle);
    const irmEncoded = AbiCoder.encodeParameter('address', irm);
    const lltvEncoded = AbiCoder.encodeParameter('uint256', lltv);
    const userEncoded = AbiCoder.encodeParameter('address', user);
    const closeTypeEncoded = AbiCoder.encodeParameter('uint8', closeType);
    return [loanTokenEncoded, collTokenEncoded, oracleEncoded, irmEncoded, lltvEncoded, userEncoded, closeTypeEncoded];
  },
  decode(subData: SubData) {
    const loanToken = AbiCoder.decodeParameter('address', subData[0]) as unknown as EthereumAddress;
    const collToken = AbiCoder.decodeParameter('address', subData[1]) as any as EthereumAddress;
    const oracle = AbiCoder.decodeParameter('address', subData[2]) as any as EthereumAddress;
    const irm = AbiCoder.decodeParameter('address', subData[3]) as any as EthereumAddress;
    const lltv = AbiCoder.decodeParameter('uint256', subData[4]) as any as EthereumAddress;
    const user = AbiCoder.decodeParameter('address', subData[5]) as any as EthereumAddress;
    const closeType = Number(AbiCoder.decodeParameter('uint8', subData[6])) as CloseStrategyType;

    return {
      loanToken,
      collToken,
      oracle,
      irm,
      lltv,
      user,
      closeType,
    };
  },
};

/**
_______  __       __    __   __   _______
|   ____||  |     |  |  |  | |  | |       \
|  |__   |  |     |  |  |  | |  | |  .--.  |
|   __|  |  |     |  |  |  | |  | |  |  |  |
|  |     |  `----.|  `--'  | |  | |  '--'  |
|__|     |_______| \______/  |__| |_______/
 */
export const fluidLeverageManagementSubData = {
  encode: (
    nftId: string,
    vault: EthereumAddress,
    ratioState: RatioState,
    targetRatio: number,
  ) => {
    const nftIdEncoded = AbiCoder.encodeParameter('uint256', nftId);
    const vaultEncoded = AbiCoder.encodeParameter('address', vault);
    const ratioStateEncoded = AbiCoder.encodeParameter('uint8', ratioState);
    const targetRatioEncoded = AbiCoder.encodeParameter('uint256', ratioPercentageToWei(targetRatio));
    const wrapEthEncoded = AbiCoder.encodeParameter('bool', true);

    const isRepay = ratioState === RatioState.UNDER;
    const collActionType = isRepay ? CollActionType.WITHDRAW : CollActionType.SUPPLY;
    const debtActionType = isRepay ? DebtActionType.PAYBACK : DebtActionType.BORROW;

    const collActionTypeEncoded = AbiCoder.encodeParameter('uint8', collActionType);
    const debtActionTypeEncoded = AbiCoder.encodeParameter('uint8', debtActionType);

    return [
      nftIdEncoded,
      vaultEncoded,
      ratioStateEncoded,
      targetRatioEncoded,
      wrapEthEncoded,
      collActionTypeEncoded,
      debtActionTypeEncoded,
    ];
  },
  decode: (subData: SubData) => {
    const nftId = AbiCoder.decodeParameter('uint256', subData[0]) as any as string;
    const vault = AbiCoder.decodeParameter('address', subData[1]) as unknown as EthereumAddress;
    const ratioState = AbiCoder.decodeParameter('uint8', subData[2]) as any as RatioState;
    const weiRatio = AbiCoder.decodeParameter('uint256', subData[3]) as any as string;
    const targetRatio = weiToRatioPercentage(weiRatio);

    return {
      nftId, vault, ratioState, targetRatio,
    };
  },
};

export const fluidLiquidationProtectionSubData = fluidLeverageManagementSubData;
