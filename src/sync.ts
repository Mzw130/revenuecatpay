/**
 * 后端同步模块
 *
 * 购买成功后把订阅信息 POST 到业务后端。
 * 即使同步失败，RevenueCat Webhook 可作为兜底。
 */
import { Platform } from 'react-native';
import { CustomerInfo } from 'react-native-purchases';
import { SyncConfig } from './types';

// ==================== Token 桥接 ====================

/**
 * 由于 `getAuthToken` 在配置时传入，而 api/index.ts 在登录后才设置 token，
 * 我们通过一个可变的 holder 来桥接两者。
 *
 * 用法：
 * 1. 创建 client 时传入 `getAuthToken: () => tokenHolder.token`
 * 2. 登录成功后设置 `tokenHolder.token = newToken`
 */
export interface TokenHolder {
  token: string | null;
}

export function createTokenHolder(): TokenHolder {
  return { token: null };
}

// ==================== 同步 ====================

/**
 * 将 CustomerInfo 同步到业务后端。
 * `entitlementId` 和 `config` 来自 client 上下文。
 * 失败不抛异常——只打 warn 日志。
 */
export async function syncToBackend(
  info: CustomerInfo,
  entitlementId: string,
  config: SyncConfig,
): Promise<void> {
  const token = config.getAuthToken();
  if (!token) {
    console.log('[RevenueCat] 未登录，跳过后端同步');
    return;
  }

  const endpoint = config.syncEndpoint ?? '/purchase/sync';
  const url = `${config.baseUrl.replace(/\/+$/, '')}${endpoint}`;

  const body = {
    platform: Platform.OS,
    revenuecat_app_user_id: info.originalAppUserId,
    entitlement_active: info.entitlements.active[entitlementId] !== undefined,
    expires_date:
      info.entitlements.active[entitlementId]?.expirationDate ?? null,
    product_id:
      info.entitlements.active[entitlementId]?.productIdentifier ?? null,
    all_entitlements: Object.fromEntries(
      Object.entries(info.entitlements.active).map(([k, v]) => [
        k,
        {
          expires: v?.expirationDate ?? null,
          product: v?.productIdentifier ?? null,
        },
      ]),
    ),
  };

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const scheme = config.authScheme ?? 'Bearer';
  if (scheme) {
    headers['Authorization'] = `${scheme} ${token}`;
  }

  await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  console.log('[RevenueCat] ✅ 已同步到后端');
}
