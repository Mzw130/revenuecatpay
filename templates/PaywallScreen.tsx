/**
 * 通用付费墙模板 — PaywallScreen
 *
 * 比 ProMembershipScreen 更精简、更易于定制。
 * 适合作为新项目的付费墙起点。
 *
 * ============================================================
 * 使用说明：复制后按 CUSTOMIZATION POINT 标注逐处修改。
 * ============================================================
 *
 * 接收 props（可从导航路由或其他方式传入）：
 *   - onSuccess: 购买成功后的回调
 *   - onClose: 关闭付费墙的回调
 *   - benefits: 权益文案数组
 *   - heroImage: Hero 图片 source
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Alert, Image, Dimensions, ActivityIndicator,
} from 'react-native';

// ============================================================
// CUSTOMIZATION POINT #1: 替换为你的主题
// ============================================================
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../theme';

// ============================================================
// CUSTOMIZATION POINT #2: 替换为你的 RevenueCat client 实例
// ============================================================
import { revenueCat } from '../revenuecat';
import { PlanItem } from '@clipai/react-native-revenuecat';

const { height: SCREEN_H } = Dimensions.get('window');

interface PaywallScreenProps {
  onSuccess?: () => void;
  onClose?: () => void;
  benefits?: string[];
  heroImage?: any;
}

export default function PaywallScreen({
  onSuccess,
  onClose,
  benefits,
  heroImage,
}: PaywallScreenProps) {
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  // ============================================================
  // CUSTOMIZATION POINT #3: 替换为默认权益文案
  // ============================================================
  const perks = benefits ?? ['全部 Pro 功能', '无限使用', '随时可取消'];

  useEffect(() => {
    loadPlans();
  }, []);

  async function loadPlans() {
    try {
      const items = await revenueCat.fetchPlans();
      setPlans(items);
      const defaultPlan = items.find(p => p.period === 'year') || items[0];
      if (defaultPlan) setSelectedId(defaultPlan.id);
    } catch (e: any) {
      Alert.alert('加载失败', e.message || '请检查网络后重试');
    }
    setLoading(false);
  }

  async function handlePurchase() {
    const plan = plans.find(p => p.id === selectedId);
    if (!plan) return;
    setPurchasing(true);
    const result = await revenueCat.purchase(plan.package);
    setPurchasing(false);
    if (result.success) {
      onSuccess?.();
    } else if (!result.cancelled && result.error) {
      Alert.alert('购买失败', result.error);
    }
  }

  async function handleRestore() {
    setRestoring(true);
    const result = await revenueCat.restore();
    setRestoring(false);
    if (result.success) {
      onSuccess?.();
    } else if (result.error) {
      Alert.alert('恢复失败', result.error);
    } else {
      Alert.alert('未找到订阅', '没有发现可恢复的订阅');
    }
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: SCREEN_H * 0.4 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {heroImage && (
        <Image source={heroImage} style={styles.heroImage} resizeMode="cover" />
      )}

      <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.content}>
        {heroImage && <View style={{ height: SCREEN_H * 0.35 }} />}

        {/* 权益列表 */}
        <View style={styles.benefits}>
          {perks.map((b) => (
            <View key={b} style={styles.benefitRow}>
              <Text style={styles.checkmark}>✓</Text>
              <Text style={styles.benefitText}>{b}</Text>
            </View>
          ))}
        </View>

        {/* 方案选择 */}
        <View style={styles.plans}>
          {plans.map((plan) => {
            const isSelected = selectedId === plan.id;
            return (
              <TouchableOpacity
                key={plan.id}
                style={[styles.planCard, isSelected && styles.planCardSelected]}
                onPress={() => setSelectedId(plan.id)}
                activeOpacity={0.8}
              >
                <View style={styles.planRow}>
                  <Text style={styles.planTitle}>{plan.title}</Text>
                  {plan.introductoryText ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{plan.introductoryText}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.planPrice}>{plan.priceString}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {plans.length === 0 && (
          <Text style={styles.emptyText}>暂无可用的订阅方案</Text>
        )}

        {/* CTA */}
        <TouchableOpacity
          style={[styles.cta, purchasing && { opacity: 0.6 }]}
          onPress={handlePurchase}
          disabled={purchasing || plans.length === 0}
        >
          <Text style={styles.ctaText}>
            {purchasing ? '处理中...' : '继续'}
          </Text>
        </TouchableOpacity>

        {/* 恢复 + 条款 */}
        <TouchableOpacity onPress={handleRestore} disabled={restoring} style={styles.restoreBtn}>
          <Text style={styles.restoreText}>
            {restoring ? '恢复中...' : '恢复购买'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>随时可取消 · 自动续期</Text>
      </ScrollView>
    </View>
  );
}

// ============================================================
// CUSTOMIZATION POINT #4: 替换为你的主题 tokens
// ============================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  heroImage: { position: 'absolute', top: 0, left: 0, right: 0, height: SCREEN_H * 0.5 },
  closeBtn: {
    position: 'absolute', top: 56, left: Spacing.xl, zIndex: 10,
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  closeText: { color: '#fff', fontSize: 16 },
  content: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing['3xl'] },
  benefits: { gap: Spacing.md, marginBottom: Spacing.xl },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  checkmark: { color: Colors.primary, fontSize: 18, fontWeight: FontWeight.bold },
  benefitText: { fontSize: FontSize.base, color: '#fff' },
  plans: { gap: Spacing.md, marginBottom: Spacing.xl },
  planCard: {
    backgroundColor: Colors.darkCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  planCardSelected: { borderColor: Colors.primary },
  planRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  planTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: '#fff' },
  planPrice: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: '#fff' },
  badge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  badgeText: { fontSize: FontSize.xs, color: '#fff', fontWeight: FontWeight.semibold },
  emptyText: { color: '#999', textAlign: 'center', padding: Spacing.lg },
  cta: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.base,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  ctaText: { color: '#fff', fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  restoreBtn: { alignItems: 'center', marginBottom: Spacing.md },
  restoreText: { color: Colors.primary, fontSize: FontSize.base },
  footerText: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
});
