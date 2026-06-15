/**
 * 订阅确认页模板 — SubscriptionScreen
 *
 * ============================================================
 * 使用说明：复制此文件到你的项目的 src/screens/ 目录下，
 * 然后按 CUSTOMIZATION POINT 标注逐处修改。
 * ============================================================
 *
 * 此页面从 ProMembershipScreen 选择方案后 push 进来，
 * 展示单个方案的详细信息并确认购买。
 *
 * 路由参数：{ plan: PlanItem } —— 由上游页面传入
 */

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image, Dimensions, ActivityIndicator, Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// ============================================================
// CUSTOMIZATION POINT #1: 替换为你的主题导入
// ============================================================
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../theme';

// ============================================================
// CUSTOMIZATION POINT #2: 替换为你的 RevenueCat client 实例
// ============================================================
import { revenueCat } from '../revenuecat';
import { PlanItem } from '@clipai/react-native-revenuecat';

const { height: SCREEN_H } = Dimensions.get('window');

export default function SubscriptionScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const plan = (route.params as any)?.plan as PlanItem | undefined;
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  async function handleSubscribe() {
    if (!plan) return;
    setPurchasing(true);
    const result = await revenueCat.purchase(plan.package);
    setPurchasing(false);
    if (result.success) {
      // ============================================================
      // CUSTOMIZATION POINT #3: 替换为你的成功提示文案和导航
      // ============================================================
      Alert.alert('订阅成功', '欢迎成为 Pro 会员！', [
        { text: '开始使用', onPress: () => navigation.popToTop() },
      ]);
    } else if (!result.cancelled && result.error) {
      Alert.alert('购买失败', result.error);
    }
  }

  async function handleRestore() {
    setRestoring(true);
    const result = await revenueCat.restore();
    setRestoring(false);
    if (result.success) {
      Alert.alert('恢复成功', '您的 Pro 订阅已恢复', [
        { text: '好的', onPress: () => navigation.popToTop() },
      ]);
    } else if (result.error) {
      Alert.alert('恢复失败', result.error);
    } else {
      Alert.alert('未找到订阅', '没有发现可恢复的 Pro 订阅');
    }
  }

  return (
    <View style={styles.container}>
      {/* ============================================================
       * CUSTOMIZATION POINT #4: 替换 Hero 图片
       * ============================================================ */}
      <Image
        source={require('../../assets/design/hero.jpeg')}
        style={styles.heroImage}
        resizeMode="cover"
      />
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.5)']} style={styles.heroFade} />

      <TouchableOpacity style={styles.allPlansBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.allPlansText}>全部方案</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="close" size={18} color="#fff" />
      </TouchableOpacity>

      {purchasing && (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>正在处理订阅...</Text>
        </View>
      )}

      <View style={styles.sheet}>
        <View style={styles.sheetHeader}>
          {/* ============================================================
           * CUSTOMIZATION POINT #5: 替��为你的应用商店名称
           * ============================================================ */}
          <Text style={styles.sheetTitle}>App Store</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="close-circle" size={24} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={styles.planCard}>
          <View style={styles.planRow}>
            <LinearGradient colors={[Colors.proGradientStart, Colors.proGradientEnd]} style={styles.appIcon}>
              <Ionicons name="play" size={20} color="#fff" />
            </LinearGradient>
            <View style={styles.planInfo}>
              <Text style={styles.planName}>{plan?.title || 'Pro'}</Text>
              {/* ============================================================
               * CUSTOMIZATION POINT #6: 替换为你的 App 名称
               * ============================================================ */}
              <Text style={styles.planApp}>ClipAI: AI Video Generator</Text>
              <Text style={styles.planType}>
                {plan?.introductoryText ? `${plan.introductoryText} · ` : ''}订阅
              </Text>
            </View>
          </View>
          <View style={styles.divider} />
          <Text style={styles.price}>{plan?.priceString || '-'}</Text>
          {/* ============================================================
           * CUSTOMIZATION POINT #7: 替换为对应平台的法律声明
           * ============================================================ */}
          <Text style={styles.legal}>
            在每个续期日期前至少一天，你可随时在"设置" &gt; "Apple 账户"中取消。方案将自动续期，直到取消为止。
          </Text>
          <Text style={styles.account}>确认购买以继续</Text>
        </View>

        <TouchableOpacity
          style={[styles.subscribeBtn, purchasing && { opacity: 0.6 }]}
          onPress={handleSubscribe}
          disabled={purchasing || !plan}
        >
          <Text style={styles.subscribeText}>
            {purchasing ? '处理中...' : plan ? '订阅' : '暂不可用'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.restoreBtn} onPress={handleRestore} disabled={restoring}>
          <Text style={styles.restoreText}>
            {restoring ? '恢复中...' : '恢复购买'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ============================================================
// CUSTOMIZATION POINT #8: 替换为你的主题 tokens
// ============================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  heroImage: { position: 'absolute', top: 0, left: 0, right: 0, height: SCREEN_H * 0.55 },
  heroFade: { position: 'absolute', top: SCREEN_H * 0.3, left: 0, right: 0, height: SCREEN_H * 0.25 },
  allPlansBtn: {
    position: 'absolute', top: 56, left: Spacing.xl, zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: BorderRadius.full,
  },
  allPlansText: { color: '#fff', fontSize: FontSize.sm },
  closeBtn: {
    position: 'absolute', top: 56, right: Spacing.xl, zIndex: 10,
    width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center', alignItems: 'center',
  },
  loadingBox: {
    position: 'absolute', top: '40%', alignSelf: 'center', zIndex: 5,
    backgroundColor: 'rgba(0,0,0,0.6)', padding: Spacing.xl, borderRadius: BorderRadius.lg, alignItems: 'center', gap: Spacing.sm,
  },
  loadingText: { color: '#fff', fontSize: FontSize.sm },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#F2F2F7', borderTopLeftRadius: BorderRadius['2xl'], borderTopRightRadius: BorderRadius['2xl'],
    padding: Spacing.xl, paddingBottom: Spacing['3xl'],
  },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  sheetTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text },
  planCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg },
  planRow: { flexDirection: 'row', gap: Spacing.md, alignItems: 'center' },
  appIcon: { width: 48, height: 48, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center' },
  planInfo: { flex: 1 },
  planName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.text },
  planApp: { fontSize: FontSize.sm, color: Colors.textMuted },
  planType: { fontSize: FontSize.xs, color: Colors.textMuted },
  divider: { height: 1, backgroundColor: Colors.borderLight, marginVertical: Spacing.md },
  price: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.md },
  legal: { fontSize: FontSize.xs, color: Colors.textMuted, lineHeight: 18, marginBottom: Spacing.md },
  account: { fontSize: FontSize.sm, color: Colors.textSecondary },
  subscribeBtn: {
    backgroundColor: '#007AFF', borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.base, alignItems: 'center',
  },
  subscribeText: { color: '#fff', fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  restoreBtn: {
    backgroundColor: 'transparent', borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md, alignItems: 'center', marginTop: Spacing.sm,
  },
  restoreText: { color: '#007AFF', fontSize: FontSize.base },
});
