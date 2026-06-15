/**
 * 付费墙模板 — ProMembershipScreen
 *
 * ============================================================
 * 使用说明：复制此文件到你的项目的 src/screens/ 目录下，
 * 然后按 CUSTOMIZATION POINT 标注逐处修改。
 * ============================================================
 *
 * 依赖要求：
 *   - react-native-purchases (RevenueCat SDK)
 *   - @react-navigation/native
 *   - expo-linear-gradient (可选，可替换为 View)
 *   - @expo/vector-icons (可选，可替换为任意图标库)
 *   - 你的主题系统
 *   - 你的 GradientButton 组件（或替换为 TouchableOpacity）
 *
 * 使用方式：
 *   import { revenueCat } from '../revenuecat';
 *   // 然后直接在组件中使用 revenueCat.fetchPlans() / revenueCat.purchase() 等
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Alert, Image, Dimensions, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// ============================================================
// CUSTOMIZATION POINT #1: 替换为你的主题导入
// ============================================================
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../theme';

// ============================================================
// CUSTOMIZATION POINT #2: 替换为你的 GradientButton 组件
// 如果没有，可以改用 TouchableOpacity
// ============================================================
import GradientButton from '../components/GradientButton';

// ============================================================
// CUSTOMIZATION POINT #3: 替换为你的 RevenueCat client 实例
// ============================================================
import { revenueCat } from '../revenuecat';
import { PlanItem } from '@clipai/react-native-revenuecat';

const { height: SCREEN_H } = Dimensions.get('window');

// ============================================================
// CUSTOMIZATION POINT #4: 替换为你的 Pro 权益文案
// ============================================================
const BENEFITS = [
  '免费使用 1,000+ 视频模板',
  '积分充值享 5 折优惠',
  '订阅即得 1500 积分',
];

export default function ProMembershipScreen() {
  const navigation = useNavigation();
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  async function loadPlans() {
    try {
      const items = await revenueCat.fetchPlans();
      setPlans(items);
      const defaultPlan = items.find(p => p.period === 'year') || items[0];
      if (defaultPlan) setSelectedPlanId(defaultPlan.id);
    } catch (e: any) {
      Alert.alert('加载失败', e.message || '请检查网络后重试');
    }
    setLoading(false);
  }

  async function handleContinue() {
    const plan = plans.find(p => p.id === selectedPlanId);
    if (!plan) return;
    setPurchasing(true);
    const result = await revenueCat.purchase(plan.package);
    setPurchasing(false);
    if (result.success) {
      // ============================================================
      // CUSTOMIZATION POINT #5: 替换为你的成功提示和导航目标
      // ============================================================
      Alert.alert('订阅成功', '欢迎成为 Pro 会员！', [
        { text: '开始使用', onPress: () => navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] }) },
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
        // ============================================================
        // CUSTOMIZATION POINT #6: 替换为你的导航目标
        // ============================================================
        { text: '好的', onPress: () => navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] }) },
      ]);
    } else if (result.error) {
      Alert.alert('恢复失败', result.error);
    } else {
      Alert.alert('未找到订阅', '没有发现可恢复的 Pro 订阅');
    }
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: SCREEN_H * 0.4 }} />
        <Text style={styles.loadingText}>加载订阅方案...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* ============================================================
       * CUSTOMIZATION POINT #7: 替换 Hero 图片
       * ============================================================ */}
      <Image
        source={require('../../assets/design/paywall-hero.jpeg')}
        style={styles.heroImage}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.7)', '#000']}
        style={styles.heroFade}
      />

      <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="close" size={20} color="#fff" />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={{ height: SCREEN_H * 0.32 }} />

        <View style={styles.benefits}>
          {BENEFITS.map((b) => (
            <View key={b} style={styles.benefitRow}>
              <Ionicons name="checkmark-circle" size={18} color="#fff" />
              <Text style={styles.benefitText}>{b}</Text>
            </View>
          ))}
        </View>

        <View style={styles.plans}>
          {plans.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            const isYearly = plan.period === 'year';
            if (isYearly && plans.length > 1) {
              return (
                <TouchableOpacity
                  key={plan.id}
                  activeOpacity={0.85}
                  onPress={() => setSelectedPlanId(plan.id)}
                >
                  <LinearGradient
                    colors={isSelected ? ['#FF5E62', '#FF9966'] : ['#2A2A2A', '#1A1A1A']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.superPlan, isSelected && { borderWidth: 2, borderColor: '#FF5E62' }]}
                  >
                    <View>
                      <Text style={styles.superTitle}>{plan.title}</Text>
                      {plan.introductoryText ? (
                        <Text style={styles.superSub}>{plan.introductoryText}</Text>
                      ) : null}
                    </View>
                    <View style={styles.saveBadge}>
                      <Text style={styles.saveText}>{plan.priceString}</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              );
            }
            return (
              <TouchableOpacity
                key={plan.id}
                style={[styles.planCard, isSelected && styles.planCardActive]}
                onPress={() => setSelectedPlanId(plan.id)}
                activeOpacity={0.8}
              >
                {plan.introductoryText ? (
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>{plan.introductoryText}</Text>
                  </View>
                ) : null}
                <Text style={styles.planTitle}>{plan.title}</Text>
                <Text style={styles.planPrice}>{plan.priceString}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {plans.length === 0 && (
          <Text style={styles.emptyText}>暂无可用的订阅方案</Text>
        )}

        <GradientButton
          title={purchasing ? '处理中...' : '继续'}
          variant="pro"
          onPress={handleContinue}
          disabled={purchasing || plans.length === 0}
          style={styles.continueBtn}
        />

        {/* ============================================================
         * CUSTOMIZATION POINT #8: 替换为你的条款/隐私政策链接
         * ============================================================ */}
        <Text style={styles.footerText}>随时可取消 · 自动续期</Text>
        <View style={styles.footerLinks}>
          {['条款', '隐私政策'].map((link, i) => (
            <React.Fragment key={link}>
              {i > 0 && <Text style={styles.footerDot}>·</Text>}
              <TouchableOpacity onPress={() => Alert.alert(link, '将在 App Store 中展示')}>
                <Text style={styles.footerLink}>{link}</Text>
              </TouchableOpacity>
            </React.Fragment>
          ))}
          <Text style={styles.footerDot}>·</Text>
          <TouchableOpacity onPress={handleRestore} disabled={restoring}>
            <Text style={styles.footerLink}>{restoring ? '恢复中...' : '恢复购买'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

// ============================================================
// CUSTOMIZATION POINT #9: 替换为你的主题 tokens
// 所有 StyleSheet.create 中的 Colors/FontSize/Spacing/BorderRadius
// 引用都需要替换
// ============================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  loadingText: { color: '#999', textAlign: 'center', marginTop: 16, fontSize: FontSize.base },
  heroImage: { position: 'absolute', top: 0, left: 0, right: 0, height: SCREEN_H * 0.5 },
  heroFade: { position: 'absolute', top: SCREEN_H * 0.2, left: 0, right: 0, height: SCREEN_H * 0.35 },
  closeBtn: {
    position: 'absolute', top: 56, left: Spacing.xl, zIndex: 10,
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  content: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing['3xl'] },
  benefits: { gap: Spacing.md, marginBottom: Spacing.xl },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  benefitText: { fontSize: FontSize.base, color: '#fff' },
  plans: { gap: Spacing.md, marginBottom: Spacing.xl },
  planCard: {
    backgroundColor: Colors.darkCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
    position: 'relative',
  },
  planCardActive: { borderColor: Colors.primary },
  discountBadge: {
    position: 'absolute', top: -10, right: Spacing.lg,
    backgroundColor: Colors.primary,
    paddingHorizontal: 10, paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  discountText: { fontSize: FontSize.xs, color: '#fff', fontWeight: FontWeight.semibold },
  planTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: '#fff' },
  planPrice: { fontSize: FontSize.base, color: '#fff' },
  superPlan: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  superTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: '#fff' },
  superSub: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  saveBadge: {
    backgroundColor: '#fff',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  saveText: { fontSize: FontSize.sm, color: '#FF5E62', fontWeight: FontWeight.semibold },
  emptyText: { color: '#999', textAlign: 'center', padding: Spacing.lg },
  continueBtn: { marginBottom: Spacing.md },
  footerText: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: Spacing.sm },
  footerLinks: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: Spacing.sm },
  footerLink: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)' },
  footerDot: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.5)' },
});
