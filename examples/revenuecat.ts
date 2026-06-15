/**
 * 配置入口示例 — 复制到你的项目中
 *
 * 展示如何用 30 行代码接入 RevenueCat 内购。
 * 其他项目只需改 3 处：apiKeys、entitlementId、baseUrl。
 *
 * 使用方式：
 *   1. 复制此文件到 src/revenuecat.ts
 *   2. 替换 apiKeys 为你的 RevenueCat Public API Key
 *   3. 确认 entitlementId 与 RevenueCat Dashboard 一致
 *   4. 配置 backendSync.baseUrl 指向你的后端
 */
import { createRevenueCatClient, createTokenHolder } from '@clipai/react-native-revenuecat';

// Token 桥接 — 登录后在 api/index.ts 中更新 tokenHolder.token = newToken
export const tokenHolder = createTokenHolder();

export const revenueCat = createRevenueCatClient({
  // ============================================================
  // CUSTOMIZATION POINT: 替换为你的 RevenueCat API Keys
  // 从 https://app.revenuecat.com → Project Settings → API Keys 获取
  // ============================================================
  apiKeys: {
    ios: 'rc_pub_YOUR_IOS_KEY',
    android: 'rc_pub_YOUR_ANDROID_KEY',
  },

  // ============================================================
  // CUSTOMIZATION POINT: 与 RevenueCat Dashboard → Entitlements 一致
  // 常用值：'pro' | 'premium' | 'vip'
  // ============================================================
  entitlementId: 'pro',

  // ============================================================
  // CUSTOMIZATION POINT: 后端同步（可选）
  // 购买成功后自动 POST 到你的后端，省略则跳过同步
  // ============================================================
  backendSync: {
    baseUrl: __DEV__
      ? 'http://localhost:3000/api/v1'
      : 'https://api.example.com/api/v1',
    getAuthToken: () => tokenHolder.token,
  },
});
