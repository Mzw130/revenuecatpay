# @clipai/react-native-revenuecat

可复用的 RevenueCat IAP 集成——零硬编码，配置驱动，跨项目使用。

## 安装

```bash
# 1. 安装 RevenueCat SDK（peerDependency）
npm install react-native-purchases

# 2. 安装本包（git 方式）
npm install github:clipai/react-native-revenuecat#v1.0.0

# 或者本地开发时用 file: 方式
npm install --save file:./packages/react-native-revenuecat
```

## 快速上手（3 步）

### Step 1 — 创建 client 实例

新建 `src/revenuecat.ts`：

```typescript
import { createRevenueCatClient, createTokenHolder } from '@clipai/react-native-revenuecat';
import { getStoredToken } from './api'; // 你的 token 存取逻辑

export const tokenHolder = createTokenHolder();

export const revenueCat = createRevenueCatClient({
  apiKeys: {
    ios: 'rc_pub_YOUR_IOS_KEY',
    android: 'rc_pub_YOUR_ANDROID_KEY',
  },
  entitlementId: 'pro',              // 与 RevenueCat Dashboard 一致
  backendSync: {                     // 可选：省略则不同步后端
    baseUrl: 'https://api.example.com/v1',
    getAuthToken: () => tokenHolder.token,
  },
});
```

### Step 2 — App 启动时初始化

在 `App.tsx` 中：

```typescript
import { revenueCat } from './src/revenuecat';

export default function App() {
  useEffect(() => {
    revenueCat.initialize();
  }, []);
  // ...
}
```

### Step 3 — 登录后绑定用户

在登录成功后：

```typescript
import { revenueCat, tokenHolder } from './src/revenuecat';

async function onLoginSuccess(user: User, token: string) {
  tokenHolder.token = token;
  revenueCat.logIn(user.id).catch(() => {});
}
```

## API 参考

### `createRevenueCatClient(config)`

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `apiKeys.ios` | `string` | ✅ | iOS RevenueCat Public API Key |
| `apiKeys.android` | `string` | ✅ | Android RevenueCat Public API Key |
| `entitlementId` | `string` | ❌ | Entitlement ID，默认 `'pro'` |
| `debugLogsEnabled` | `boolean` | ❌ | 开发模式下打印 debug 日志，默认 `true` |
| `backendSync` | `SyncConfig` | ❌ | 后端同步配置，省略则跳过 |

#### `SyncConfig`

| 字段 | 类型 | 必填 | 默认值 |
|------|------|------|--------|
| `baseUrl` | `string` | ✅ | - |
| `syncEndpoint` | `string` | ❌ | `'/purchase/sync'` |
| `authScheme` | `string \| null` | ❌ | `'Bearer'` |
| `getAuthToken` | `() => string \| null` | ✅ | - |

### 返回的 Client 方法

| 方法 | 说明 |
|------|------|
| `initialize()` | 初始化 SDK（幂等） |
| `logIn(userId)` | 绑定用户 ID，支持跨设备恢复 |
| `logOut()` | 解除用户绑定 |
| `fetchPlans()` | 获取方案列表 → `PlanItem[]` |
| `purchase(pkg)` | 购买 → `PurchaseResult` |
| `restore()` | 恢复购买 → `PurchaseResult` |
| `checkSubscription()` | 查询订阅状态 → `SubscriptionStatus` |
| `getCustomerInfo()` | 原始 CustomerInfo |
| `isEntitlementActive(info)` | 判断 entitlement 是否活跃 |
| `getExpirationDate(info)` | 获取过期时间 |
| `getActiveProductId(info)` | 获取当前产品 ID |
| `isSandbox(info)` | 是否沙箱环境 |
| `onSubscriptionChange(cb)` | 监听订阅变化，返回取消函数 |

### 类型

```typescript
interface PlanItem {
  id: string;
  title: string;
  price: string;
  priceString: string;
  period: string;           // 'month' | 'year' | 'lifetime'
  isIntroductory: boolean;
  introductoryText: string;
  package: PurchasesPackage;
}

interface PurchaseResult {
  success: boolean;
  cancelled: boolean;
  productId?: string;
  error?: string;
}

interface SubscriptionStatus {
  isPro: boolean;
  expiresAt: string | null;
  productId: string | null;
  platform: 'ios' | 'android';
}
```

## 模板文件

`templates/` 目录下有 3 个 UI 模板，复制到项目中后按 `CUSTOMIZATION POINT:` 注释逐处修改：

| 模板 | 说明 |
|------|------|
| `ProMembershipScreen.tsx` | 完整付费墙（Hero + 权益 + 方案卡片 + CTA） |
| `SubscriptionScreen.tsx` | 单方案确认页（Apple 风格底部弹窗） |
| `PaywallScreen.tsx` | 精简通用付费墙（推荐新项目使用） |

所有模板只需修改 4 类内容：
1. **主题导入** — 替换 `Colors`/`FontSize`/`Spacing` 等
2. **RevenueCat client** — 替换为你的 `revenueCat` 实例导入路径
3. **文案/图片** — hero 图、权益列表、品牌名
4. **导航目标** — 购买成功后的跳转路由

## 后端同步

购买成功后会自动 POST 到配置的 `baseUrl + syncEndpoint`，payload 格式：

```json
{
  "platform": "ios",
  "revenuecat_app_user_id": "xxx",
  "entitlement_active": true,
  "expires_date": "2026-07-15T00:00:00Z",
  "product_id": "clipai_pro_yearly",
  "all_entitlements": {
    "pro": { "expires": "2026-07-15T00:00:00Z", "product": "clipai_pro_yearly" }
  }
}
```

同步失败不影响主流程（仅打印 warn），RevenueCat Webhook 作为兜底方案。

## License

MIT
