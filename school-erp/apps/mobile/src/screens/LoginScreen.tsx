import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import {
  hasValidationErrors,
  validateSignIn,
  type AuthRole,
  type FieldValidationErrors,
} from '@school-erp/auth';
import { radii, spacing } from '@school-erp/design-system';
import { AbstractLogoMark } from '../components/AbstractLogoMark';

interface LoginScreenProps {
  onAuthenticated: (role: AuthRole) => void;
}

const ROLE_GROUPS: Array<{ id: 'student_parent' | 'teacher' | 'super_admin'; label: string; placeholder: string }> = [
  { id: 'student_parent', label: 'Student/Parent', placeholder: 'aarav.10a@oakridgeschool.edu' },
  { id: 'teacher', label: 'Teacher', placeholder: 'priya.nair@oakridgeschool.edu' },
  { id: 'super_admin', label: 'Super Admin', placeholder: 'principal@oakridgeschool.edu' },
];

export function LoginScreen({ onAuthenticated }: LoginScreenProps) {
  const [roleGroup, setRoleGroup] = useState<'student_parent' | 'teacher' | 'super_admin'>('student_parent');
  const [isParent, setIsParent] = useState(false);
  const [email, setEmail] = useState('aarav.10a@oakridgeschool.edu');
  const [password, setPassword] = useState('oakridge123');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldValidationErrors>({});
  const sheetAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(sheetAnim, { toValue: 1, duration: 380, useNativeDriver: true }).start();
  }, [sheetAnim]);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
  };

  const resolvedRole: AuthRole =
    roleGroup === 'student_parent' ? (isParent ? 'parent' : 'student') : roleGroup;

  const handleSubmit = () => {
    triggerHaptic();
    const errors = validateSignIn({ email, password });
    setFieldErrors(errors);
    if (hasValidationErrors(errors)) return;
    onAuthenticated(resolvedRole);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
          {/* Midnight-Cobalt Hero */}
          <View style={styles.hero}>
            <Image
              source={require('../../assets/campus-hero.jpg')}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['rgba(6,11,34,0.92)', 'rgba(21,50,145,0.78)', 'rgba(67,56,202,0.62)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroTopRow}>
              <AbstractLogoMark size={36} />
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Oakridge ERP</Text>
              </View>
            </View>
            <View style={styles.heroTitleBlock}>
              <Text style={styles.heroTitle}>
                School <Text style={styles.heroTitleAccent}>ERP Portal</Text>
              </Text>
              <Text style={styles.heroSub}>Attendance. Results. Connected Families.</Text>
            </View>
          </View>

          {/* Rounded Elevated Sheet */}
          <Animated.View
            style={[
              styles.sheet,
              {
                opacity: sheetAnim,
                transform: [
                  {
                    translateY: sheetAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            {/* Segmented Role Selector */}
            <View style={styles.segment}>
              {ROLE_GROUPS.map((g) => {
                const active = roleGroup === g.id;
                return (
                  <Pressable
                    key={g.id}
                    onPress={() => {
                      triggerHaptic();
                      setRoleGroup(g.id);
                      setEmail(g.placeholder);
                      setFieldErrors({});
                    }}
                    style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                  >
                    <Text style={[styles.segmentText, active && styles.segmentTextActive]} numberOfLines={1}>
                      {g.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {roleGroup === 'student_parent' && (
              <View style={styles.parentToggleRow}>
                <Text style={styles.parentToggleLabel}>Account Type</Text>
                <View style={styles.parentPills}>
                  <Pressable
                    onPress={() => {
                      triggerHaptic();
                      setIsParent(false);
                    }}
                    style={[styles.smallPill, !isParent && styles.smallPillDark]}
                  >
                    <Text style={[styles.smallPillText, !isParent && { color: '#FFF' }]}>Student</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      triggerHaptic();
                      setIsParent(true);
                    }}
                    style={[styles.smallPill, isParent && styles.smallPillIndigo]}
                  >
                    <Text style={[styles.smallPillText, isParent && { color: '#FFF' }]}>Parent (AI Call)</Text>
                  </Pressable>
                </View>
              </View>
            )}

            <Text style={styles.heading}>Welcome Back!</Text>
            <Text style={styles.subHeading}>Sign in to continue to your school workspace.</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="email@oakridgeschool.edu"
                placeholderTextColor="#94A3B8"
                style={[styles.input, fieldErrors.email && styles.inputError]}
              />
              {fieldErrors.email ? <Text style={styles.errorText}>{fieldErrors.email}</Text> : null}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordWrap}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholder="Enter password"
                  placeholderTextColor="#94A3B8"
                  style={[styles.input, { flex: 1 }, fieldErrors.password && styles.inputError]}
                />
                <Pressable onPress={() => setShowPassword((p) => !p)} style={styles.showBtn}>
                  <Text style={styles.showBtnText}>{showPassword ? 'Hide' : 'Show'}</Text>
                </Pressable>
              </View>
              {fieldErrors.password ? <Text style={styles.errorText}>{fieldErrors.password}</Text> : null}
            </View>

            <Pressable onPress={handleSubmit} style={({ pressed }) => [pressed && { opacity: 0.92 }]}>
              <LinearGradient
                colors={['#2563EB', '#4F46E5', '#7C3AED']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.ctaButton}
              >
                <Text style={styles.ctaText}>
                  Sign In as {resolvedRole.replace('_', ' ').toUpperCase()} →
                </Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#070D24' },
  scrollContent: { flexGrow: 1 },
  hero: {
    height: 230,
    paddingHorizontal: spacing[5],
    paddingTop: spacing[4],
    paddingBottom: spacing[8],
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  heroImage: { ...StyleSheet.absoluteFillObject, opacity: 0.5 },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  badgeText: { color: '#E0E7FF', fontSize: 11, fontWeight: '700' },
  heroTitleBlock: { gap: 4 },
  heroTitle: { color: '#FFFFFF', fontSize: 30, fontWeight: '900', letterSpacing: -0.6 },
  heroTitleAccent: { color: '#A5B4FC' },
  heroSub: { color: '#DBEAFE', fontSize: 13, fontWeight: '600' },
  sheet: {
    flex: 1,
    marginTop: -22,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: spacing[5],
    gap: 14,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#EEF1FB',
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: '#E0E5F7',
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#1E1B4B',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 2,
  },
  segmentText: { fontSize: 11.5, fontWeight: '700', color: '#64748B' },
  segmentTextActive: { color: '#3730A3' },
  parentToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F4FF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E0E7FF',
  },
  parentToggleLabel: { fontSize: 11.5, fontWeight: '700', color: '#3730A3' },
  parentPills: { flexDirection: 'row', gap: 4 },
  smallPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: '#FFFFFF' },
  smallPillDark: { backgroundColor: '#181824' },
  smallPillIndigo: { backgroundColor: '#4F46E5' },
  smallPillText: { fontSize: 10.5, fontWeight: '700', color: '#475569' },
  heading: { fontSize: 24, fontWeight: '900', color: '#0F172A', marginTop: 4 },
  subHeading: { fontSize: 13, color: '#64748B', marginTop: -8 },
  fieldGroup: { gap: 6 },
  label: { fontSize: 12, fontWeight: '700', color: '#1E293B' },
  input: {
    backgroundColor: '#F7F8FD',
    borderWidth: 1,
    borderColor: '#E2E6F4',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
  },
  inputError: { borderColor: '#F43F5E' },
  errorText: { fontSize: 11, fontWeight: '600', color: '#E11D48' },
  passwordWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  showBtn: { paddingHorizontal: 12, paddingVertical: 10 },
  showBtnText: { fontSize: 12, fontWeight: '700', color: '#4F46E5' },
  ctaButton: {
    marginTop: 6,
    borderRadius: radii.pill,
    paddingVertical: 15,
    alignItems: 'center',
  },
  ctaText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
