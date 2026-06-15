/**
 * RevenueCat Client 工厂
 *
 * `createRevenueCatClient(config)` 返回一个完整的、类型安全的 client 实例。
 * 所有配置通过参数注入，零全局变量，零硬编码。
 *
 * 合并了原 `src/config/revenuecat.ts` + `src/services/revenuecat.ts` 的全部功能。
 */
import Purchases, {
  LOG_LEVEL,
  CustomerInfo,
  PurchasesPackage,
} from 'react-native-purchases';
import { Platform } from 'react-native';
import {
  RevenueCatConfig,
  RevenueCatClient,
  PlanItem,
  PurchaseResult,
  SubscriptionStatus,
} from './types';
import { syncToBackend } from './sync';

// ==================== 默认值 ====================

const DEFAULTS = {
  entitlementId: 'pro',
  debugLogsEnabled: true,
  logPrefix: '[RevenueCat]',
  syncEndpoint: '/purchase/sync',
  authScheme: 'Bearer',
} as const;

// ==================== 工厂函数 ====================

export function createRevenueCatClient(rawConfig: RevenueCatConfig): RevenueCatClient {
  const cfg = {
    ...DEFAULTS,
    ...rawConfig,
    backendSync: rawConfig.backendSync ?? null,
  };

  let initialized = false;

  const log = (msg: string) => console.log(`${cfg.logPrefix} ${msg}`);
  const warn = (msg: string) => console.warn(`${cfg.logPrefix} ${msg}`);

  // ==================== 初始化 ====================

  function initialize(): void {
    if (initialized) return;

    const apiKey = Platform.select({ ios: cfg.apiKeys.ios, android: cfg.apiKeys.android });
    if (!apiKey) {
      warn('未配置当前平台的 API Key');
      return;
    }

    Purchases.configure({ apiKey });

    if (__DEV__ && cfg.debugLogsEnabled) {
      Purchases.setLogLevel(LOG_LEVEL.DEBUG);
      log(`🔧 开发模式，日志级别: DEBUG (${Platform.OS})`);
    }

    initialized = true;
    log(`✅ 已初始化 (${Platform.OS})`);
  }

  // ==================== 用户 ====================

  async function logIn(userId: string): Promise<CustomerInfo | null> {
    try {
      const { customerInfo } = await Purchases.logIn(userId);
      log(`用户已关联: ${userId}`);
      return customerInfo;
    } catch (e) {
      warn(`logIn 失败（不影响主流程）: ${e}`);
      return null;
    }
  }

  async function logOut(): Promise<void> {
    try {
      await Purchases.logOut();
      log('用户已登出');
    } catch (e) {
      warn(`logOut 失败: ${e}`);
    }
  }

  // ==================== 商品 ====================

  async function getOfferings() {
    try {
      const offerings = await Purchases.getOfferings();
      return offerings.current;
    } catch (e) {
      console.error(`${cfg.logPrefix} getOfferings 失败:`, e);
      return null;
    }
  }

  async function fetchPlans(): Promise<PlanItem[]> {
    const offering = await getOfferings();
    if (!offering || !offering.availablePackages.length) {
      throw new Error('暂无可用订阅方案');
    }

    return offering.availablePackages.map((pkg) => {
      const { product } = pkg;

      let introductoryText = '';
      let isIntroductory = false;
      if (product.introPrice) {
        isIntroductory = true;
        const days = product.introPrice.periodNumberOfUnits;
        const unit = product.introPrice.periodUnit;
        if (unit === 'DAY') introductoryText = `${days} 天免费试用`;
        else if (unit === 'WEEK') introductoryText = `${days} 周免费试用`;
        else if (unit === 'MONTH') introductoryText = `${days} 个月免费试用`;
        else introductoryText = `免费试用`;
      }

      const period = typeof product.subscriptionPeriod === 'string'
        ? product.subscriptionPeriod
        : (product.subscriptionPeriod as any)?.unit ?? 'lifetime';

      return {
        id: pkg.identifier,
        title: product.title,
        price: `$${product.price}`,
        priceString: product.priceString,
        period,
        isIntroductory,
        introductoryText,
        package: pkg,
      };
    });
  }

  // ==================== 购买 ====================

  async function purchase(pkg: PurchasesPackage): Promise<PurchaseResult> {
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      const success = isEntitlementActive(customerInfo);
      if (success && cfg.backendSync) {
        await syncToBackend(customerInfo, cfg.entitlementId, cfg.backendSync).catch(() => {});
      }
      return {
        success,
        cancelled: false,
        productId: getActiveProductId(customerInfo) ?? pkg.identifier,
      };
    } catch (e: any) {
      if (e.userCancelled || e.code === 1) {
        return { success: false, cancelled: true };
      }
      return { success: false, cancelled: false, error: e.message || '购买失败' };
    }
  }

  async function restore(): Promise<PurchaseResult> {
    try {
      const customerInfo = await Purchases.restorePurchases();
      const success = isEntitlementActive(customerInfo);
      if (success && cfg.backendSync) {
        await syncToBackend(customerInfo, cfg.entitlementId, cfg.backendSync).catch(() => {});
      }
      return { success, cancelled: false };
    } catch (e: any) {
      return { success: false, cancelled: false, error: e.message || '恢复失败' };
    }
  }

  // ==================== 状态查询 ====================

  async function getCustomerInfo(): Promise<CustomerInfo> {
    return Purchases.getCustomerInfo();
  }

  async function checkSubscription(): Promise<SubscriptionStatus> {
    try {
      const info = await getCustomerInfo();
      return {
        isPro: isEntitlementActive(info),
        expiresAt: getExpirationDate(info),
        productId: getActiveProductId(info),
        platform: Platform.OS as 'ios' | 'android',
      };
    } catch {
      return {
        isPro: false,
        expiresAt: null,
        productId: null,
        platform: Platform.OS as 'ios' | 'android',
      };
    }
  }

  // ==================== Entitlement 辅助 ====================

  function isEntitlementActive(info: CustomerInfo): boolean {
    return info.entitlements.active[cfg.entitlementId] !== undefined;
  }

  function getExpirationDate(info: CustomerInfo): string | null {
    return info.entitlements.active[cfg.entitlementId]?.expirationDate ?? null;
  }

  function getActiveProductId(info: CustomerInfo): string | null {
    return info.entitlements.active[cfg.entitlementId]?.productIdentifier ?? null;
  }

  function isSandbox(info: CustomerInfo): boolean {
    const e = info.entitlements.active[cfg.entitlementId];
    if (!e) return false;
    return e.isSandbox === true;
  }

  // ==================== 监听 ====================

  function onSubscriptionChange(
    callback: (status: SubscriptionStatus) => void,
  ): () => void {
    const listener = (info: CustomerInfo) => {
      callback({
        isPro: isEntitlementActive(info),
        expiresAt: getExpirationDate(info),
        productId: getActiveProductId(info),
        platform: Platform.OS as 'ios' | 'android',
      });
    };
    const unsub = Purchases.addCustomerInfoUpdateListener(listener) as any;
    return () => unsub?.remove?.();
  }

  // ==================== 返回 ====================

  return {
    initialize,
    logIn,
    logOut,
    getOfferings,
    fetchPlans,
    purchase,
    restore,
    checkSubscription,
    getCustomerInfo,
    isEntitlementActive,
    getExpirationDate,
    getActiveProductId,
    isSandbox,
    onSubscriptionChange,
  };
}
