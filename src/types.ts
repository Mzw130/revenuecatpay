/**
 * @clipai/react-native-revenuecat — 类型定义
 *
 * 所有公开接口集中在此文件，消费者只需阅读此文件和 README 即可上手。
 */
import { CustomerInfo, PurchasesPackage, PurchasesOffering } from 'react-native-purchases';

// ==================== 配置 ====================

export interface RevenueCatConfig {
  /** RevenueCat API Keys，每平台一个。从 RevenueCat Dashboard → Project Settings → API Keys 获取 */
  apiKeys: {
    ios: string;
    android: string;
  };

  /**
   * Entitlement 标识符，用于判断 Pro/活跃状态。
   * 必须与 RevenueCat Dashboard → Entitlements 中配置的 ID 一致。
   * @default 'pro'
   */
  entitlementId?: string;

  /**
   * 在 __DEV__ 模式下是否启用 SDK debug 日志。
   * @default true
   */
  debugLogsEnabled?: boolean;

  /**
   * 后端同步配置。省略则跳过购买后的后端同步（购买/恢复仍正常）。
   */
  backendSync?: SyncConfig;
}

export interface SyncConfig {
  /** API 基础 URL，例如 'https://api.example.com/api/v1' */
  baseUrl: string;

  /**
   * 同步端点路径。
   * @default '/purchase/sync'
   */
  syncEndpoint?: string;

  /**
   * Authorization header 前缀。设为 null 则不发送 Authorization 头。
   * @default 'Bearer'
   */
  authScheme?: 'Bearer' | string | null;

  /**
   * 返回当前的 auth token。在同步时实时调用，确保总是拿到最新 token。
   * 返回 null 表示未登录，同步会跳过。
   */
  getAuthToken: () => string | null;
}

// ==================== 业务实体 ====================

export interface SubscriptionStatus {
  isPro: boolean;
  expiresAt: string | null;
  productId: string | null;
  platform: 'ios' | 'android';
}

export interface PlanItem {
  id: string;
  title: string;
  price: string;
  priceString: string;
  /** 'month' | 'year' | 'lifetime' | 其他 RevenueCat 周期 */
  period: string;
  isIntroductory: boolean;
  introductoryText: string;
  package: PurchasesPackage;
}

export interface PurchaseResult {
  success: boolean;
  cancelled: boolean;
  productId?: string;
  error?: string;
}

// ==================== Client ====================

/** 订阅状态变化回调 */
export type SubscriptionChangeCallback = (status: SubscriptionStatus) => void;

/**
 * `createRevenueCatClient()` 返回的 client 实例。
 * 所有支付相关操作都通过这个对象进行，无全局状态。
 */
export interface RevenueCatClient {
  // --- 初始化 ---
  /** 初始化 RevenueCat SDK。应在 App 启动时调用一次。可重复调用（幂等）。 */
  initialize: () => void;

  // --- 用户 ---
  /** 登录后调用，将 RevenueCat 实例与用户 ID 关联，支持跨设备恢复购买。 */
  logIn: (userId: string) => Promise<CustomerInfo | null>;

  /** 登出时调用，清除 RevenueCat 用户关联。 */
  logOut: () => Promise<void>;

  // --- 商品 ---
  /** 获取当前 Offering，无可用 Offering 时返回 null。 */
  getOfferings: () => Promise<PurchasesOffering | null>;

  /** 获取当前 Offering 中的方案列表，已转换为 PlanItem[]。 */
  fetchPlans: () => Promise<PlanItem[]>;

  // --- 购买 ---
  /** 发起购买。 */
  purchase: (pkg: PurchasesPackage) => Promise<PurchaseResult>;

  /** 恢复购买。 */
  restore: () => Promise<PurchaseResult>;

  // --- 状态 ---
  /** 获取当前订阅状态。 */
  checkSubscription: () => Promise<SubscriptionStatus>;

  /** 获取原始 CustomerInfo（用于高级场景）。 */
  getCustomerInfo: () => Promise<CustomerInfo>;

  // --- Entitlement 辅助 ---
  /** 检查 CustomerInfo 中配置的 entitlement 是否活跃。 */
  isEntitlementActive: (info: CustomerInfo) => boolean;

  /** 获取 entitlement 过期时间。 */
  getExpirationDate: (info: CustomerInfo) => string | null;

  /** 获取当前活跃的产品 ID。 */
  getActiveProductId: (info: CustomerInfo) => string | null;

  /** 是否在沙箱环境。 */
  isSandbox: (info: CustomerInfo) => boolean;

  // --- 监听 ---
  /**
   * 添加订阅状态变化监听器。
   * @returns 取消监听的函数。
   */
  onSubscriptionChange: (callback: SubscriptionChangeCallback) => () => void;
}
