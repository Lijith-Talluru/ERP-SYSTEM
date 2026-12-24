import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radii, shadows, spacing } from '@school-erp/design-system';
import { ActivityIcon, BriefcaseIcon, HomeIcon, UserIcon } from './Icons';

export type MobileTabKey = 'home' | 'results' | 'analytics' | 'leave';

interface PlatformBottomNavProps {
  activeTab: MobileTabKey;
  onSelectTab: (tab: MobileTabKey) => void;
  isAndroid: boolean;
}

export function PlatformBottomNav({ activeTab, onSelectTab, isAndroid }: PlatformBottomNavProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, isAndroid ? 12 : 14);

  const tabs: Array<{
    key: MobileTabKey;
    label: string;
    renderIcon: (color: string) => React.ReactNode;
  }> = [
    { key: 'home', label: 'Home', renderIcon: (c) => <HomeIcon size={18} color={c} /> },
    { key: 'results', label: 'Results', renderIcon: (c) => <BriefcaseIcon size={17} color={c} /> },
    { key: 'analytics', label: 'Analytics', renderIcon: (c) => <ActivityIcon size={18} color={c} /> },
    { key: 'leave', label: 'Leave', renderIcon: (c) => <UserIcon size={18} color={c} /> },
  ];

  return (
    <View style={[styles.dockWrapper, { paddingBottom: bottomPad }]}>
      <View style={[styles.floatingDock, isAndroid ? styles.dockAndroid : styles.dockIos]}>
        {tabs.map(({ key, label, renderIcon }) => {
          const isActive = activeTab === key;
          const iconColor = isActive ? '#12112B' : '#CBD5E1';
          return (
            <Pressable
              key={key}
              onPress={() => onSelectTab(key)}
              style={[styles.iconButton, isActive && styles.activePill]}
              accessibilityRole="tab"
              accessibilityLabel={label}
            >
              {renderIcon(iconColor)}
              {isActive && <Text style={styles.activePillText}>{label}</Text>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dockWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing[2],
    backgroundColor: 'transparent',
  },
  floatingDock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(20, 19, 36, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    borderRadius: radii.pill,
    padding: 6,
  },
  dockIos: {
    ...shadows.tabBarNative,
  },
  dockAndroid: {
    elevation: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    width: 'auto',
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
  },
  activePillText: {
    color: '#12112B',
    fontSize: 12,
    fontWeight: '800',
  },
});
