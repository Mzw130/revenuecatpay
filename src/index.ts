/**
 * @clipai/react-native-revenuecat
 *
 * 可复用的 RevenueCat 内购集成——零硬编码，配置驱动，跨项目使用。
 *
 * @example
 * ```ts
 * import { createRevenueCatClient, createTokenHolder } from '@clipai/react-native-revenuecat';
 *
 * const tokenHolder = createTokenHolder();
 *
 * export const revenueCat = createRevenueCatClient({
 *   apiKeys: { ios: 'rc_pub_xxx', android: 'rc_pub_xxx' },
 *   entitlementId: 'pro',
 *   backendSync: {
 *     baseUrl: 'https://api.example.com/v1',
 *     getAuthToken: () => tokenHolder.token,
 *   },
 * });
 *
 * // App.tsx
 * revenueCat.initialize();
 *
 * // 登录后
 * revenueCat.logIn(userId);
 * tokenHolder.token = authToken;
 * ```
 */

// 工厂
export { createRevenueCatClient } from './client';

// 工具
export { createTokenHolder, syncToBackend } from './sync';
export type { TokenHolder } from './sync';

// 类型
export type {
  RevenueCatConfig,
  SyncConfig,
  RevenueCatClient,
  SubscriptionStatus,
  PlanItem,
  PurchaseResult,
  SubscriptionChangeCallback,
} from './types';
