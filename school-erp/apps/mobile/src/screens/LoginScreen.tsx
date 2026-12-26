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
  validateEmail,
  validatePassword,
  validateSignIn,
  type AuthRole,
  type FieldValidationErrors,
} from '@school-erp/auth';
import { radii, spacing } from '@school-erp/design-system';
import { AbstractLogoMark } from '../components/AbstractLogoMark';

interface LoginScreenProps {
  onAuthenticated: (role: AuthRole) => void;
}

type PortalRole = Extract<AuthRole, 'parent' | 'teacher' | 'admin' | 'super_admin'>;
type PortalMode = 'parent' | 'admin';
type ForgotStep = 'none' | 'email' | 'otp' | 'reset';

const ROLE_CONFIGS: Record<
  PortalRole,
  {
    label: string;
    demoEmail: string;
    idLabel: string;
    defaultId: string;
    loginSubtitle: string;
    loginOption: string;
  }
> = {
  parent: {
    label: 'Parent',
    demoEmail: 'parent.mehta@oakridgeschool.edu',
    idLabel: 'Ward Roll No.',
    defaultId: 'SCH-10A-001',
    loginSubtitle: 'Monitor ward attendance, results & AI parent calls.',
    loginOption: 'Enable AI call follow-up alerts',
  },
  teacher: {
    label: 'Teacher',
    demoEmail: 'priya.nair@oakridgeschool.edu',
    idLabel: 'Faculty ID',
    defaultId: 'OAK-TCH-10A',
    loginSubtitle: 'Mark subject attendance, enter marks & submit to Class Teacher.',
    loginOption: 'Sync class & subject schedule',
  },
  admin: {
    label: 'Admin',
    demoEmail: 'admin@oakridgeschool.edu',
    idLabel: 'School Code',
    defaultId: 'OAK-BLR-01',
    loginSubtitle: 'Approve leaves, manage requests & publish class results.',
    loginOption: 'Sync school operations console',
  },
  super_admin: {
    label: 'Super Admin',
    demoEmail: 'principal@oakridgeschool.edu',
    idLabel: 'Campus Code',
    defaultId: 'OAK-HQ-01',
    loginSubtitle: 'Oversee fees, staff, campuses & analytics.',
    loginOption: 'Require 2FA verification',
  },
};

const DEMO_OTP = '482913';

export function LoginScreen({ onAuthenticated }: LoginScreenProps) {
  const [mode, setMode] = useState<PortalMode>('parent');
  const [parentRole, setParentRole] = useState<'parent' | 'teacher'>('parent');
  const [adminRole, setAdminRole] = useState<'admin' | 'super_admin'>('admin');
  const [forgotStep, setForgotStep] = useState<ForgotStep>('none');
  const [optionChecked, setOptionChecked] = useState(true);

  const [email, setEmail] = useState(ROLE_CONFIGS.parent.demoEmail);
  const [password, setPassword] = useState('oakridge123');
  const [showPassword, setShowPassword] = useState(false);

  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpVerified, setOtpVerified] = useState(false);
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const [fieldErrors, setFieldErrors] = useState<FieldValidationErrors>({});
  const sheetAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(sheetAnim, { toValue: 1, duration: 380, useNativeDriver: true }).start();
  }, [sheetAnim]);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
  };

  const activeRole: PortalRole = mode === 'parent' ? parentRole : adminRole;
  const cfg = ROLE_CONFIGS[activeRole];

  const switchMode = (next: PortalMode) => {
    triggerHaptic();
    setMode(next);
    setForgotStep('none');
    const nextRole: PortalRole = next === 'parent' ? parentRole : adminRole;
    setEmail(ROLE_CONFIGS[nextRole].demoEmail);
    setFieldErrors({});
  };

  const switchParentRole = (next: 'parent' | 'teacher') => {
    triggerHaptic();
    setParentRole(next);
    setEmail(ROLE_CONFIGS[next].demoEmail);
    setFieldErrors({});
  };

  const switchAdminRole = (next: 'admin' | 'super_admin') => {
    triggerHaptic();
    setAdminRole(next);
    setEmail(ROLE_CONFIGS[next].demoEmail);
    setFieldErrors({});
  };

  const handleLogin = () => {
    triggerHaptic();
    const errors = validateSignIn({ email, password });
    setFieldErrors(errors);
    if (hasValidationErrors(errors)) return;
    onAuthenticated(activeRole);
  };

  const handleOtpChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 6);
    setOtp(clean);
    setOtpError(null);
    if (clean.length === 6) {
      if (clean === DEMO_OTP) {
        setOtpVerified(true);
        triggerHaptic();
      } else {
        setOtpError('Incorrect code · Try 482913');
      }
    }
  };

  const handleResetPassword = () => {
    const pErr = validatePassword(newPass, true);
    if (pErr) {
      setFieldErrors({ password: pErr });
      return;
    }
    if (newPass !== confirmPass) {
      setFieldErrors({ password: 'Passwords do not match.' });
      return;
    }
    setPassword(newPass);
    setForgotStep('none');
    setFieldErrors({});
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
          <View style={styles.hero}>
            <Image source={require('../../assets/campus-hero.jpg')} style={styles.heroImage} resizeMode="cover" />
            <LinearGradient
              colors={['rgba(24,24,36,0.92)', 'rgba(39,37,59,0.85)', 'rgba(59,53,91,0.78)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroTopRow}>
              <AbstractLogoMark size={36} />
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cfg.defaultId}</Text>
              </View>
            </View>
            <View style={styles.heroTitleBlock}>
              <Text style={styles.heroTitle}>
                Oakridge <Text style={styles.heroTitleAccent}>School ERP</Text>
              </Text>
              <Text style={styles.heroSub}>{cfg.loginSubtitle}</Text>
            </View>
          </View>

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
            {/* Parent / Teacher vs Admin / Super Admin Switch */}
            <View style={styles.modeSwitch}>
              {(['parent', 'admin'] as const).map((m) => {
                const active = mode === m;
                return (
                  <Pressable key={m} onPress={() => switchMode(m)} style={[styles.modeBtn, active && styles.modeBtnActive]}>
                    <Text style={[styles.modeText, active && styles.modeTextActive]}>
                      {m === 'parent' ? 'Parent / Teacher' : 'Admin / Super Admin'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {mode === 'parent' && forgotStep === 'none' && (
              <View style={styles.segment}>
                {(['parent', 'teacher'] as const).map((r) => {
                  const active = parentRole === r;
                  return (
                    <Pressable
                      key={r}
                      onPress={() => switchParentRole(r)}
                      style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                    >
                      <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                        {r === 'parent' ? 'Parent' : 'Teacher'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {mode === 'admin' && forgotStep === 'none' && (
              <View style={styles.segment}>
                {(['admin', 'super_admin'] as const).map((r) => {
                  const active = adminRole === r;
                  return (
                    <Pressable
                      key={r}
                      onPress={() => switchAdminRole(r)}
                      style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                    >
                      <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                        {ROLE_CONFIGS[r].label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {forgotStep === 'none' ? (
              <View style={styles.formBlock}>
                <Text style={styles.fieldLabel}>{cfg.label} Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder={cfg.demoEmail}
                  placeholderTextColor="#94A3B8"
                  style={[styles.input, fieldErrors.email && styles.inputError]}
                />
                {fieldErrors.email && <Text style={styles.errorText}>{fieldErrors.email}</Text>}

                <Text style={styles.fieldLabel}>Password</Text>
                <View style={[styles.passwordRow, fieldErrors.password && styles.inputError]}>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    placeholder="Enter password"
                    placeholderTextColor="#94A3B8"
                    style={styles.passwordInput}
                  />
                  <Pressable onPress={() => setShowPassword((s) => !s)} style={styles.eyeBtn}>
                    <Text style={styles.eyeText}>{showPassword ? 'Hide' : 'Show'}</Text>
                  </Pressable>
                </View>
                {fieldErrors.password && <Text style={styles.errorText}>{fieldErrors.password}</Text>}

                <View style={styles.metaRow}>
                  <Pressable
                    onPress={() => {
                      triggerHaptic();
                      setOptionChecked((c) => !c);
                    }}
                    style={styles.optionRow}
                  >
                    <View style={[styles.checkbox, optionChecked && styles.checkboxOn]}>
                      {optionChecked && <Text style={styles.checkMark}>✓</Text>}
                    </View>
                    <Text style={styles.optionText}>{cfg.loginOption}</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setOtp('');
                      setOtpVerified(false);
                      setOtpError(null);
                      setFieldErrors({});
                      setForgotStep('email');
                    }}
                  >
                    <Text style={styles.forgotLink}>Forgot password?</Text>
                  </Pressable>
                </View>

                <Pressable onPress={handleLogin} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Log in as {cfg.label}</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.formBlock}>
                {forgotStep === 'email' && (
                  <>
                    <Text style={styles.fieldLabel}>Reset {cfg.label} Password</Text>
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      style={styles.input}
                    />
                    <Pressable
                      onPress={() => {
                        const err = validateEmail(email);
                        if (err) {
                          setFieldErrors({ email: err });
                          return;
                        }
                        setFieldErrors({});
                        setForgotStep('otp');
                      }}
                      style={styles.primaryBtn}
                    >
                      <Text style={styles.primaryBtnText}>Send OTP Code</Text>
                    </Pressable>
                  </>
                )}

                {forgotStep === 'otp' && (
                  <>
                    <Pressable onPress={() => handleOtpChange(DEMO_OTP)} style={styles.toastBanner}>
                      <Text style={styles.toastText}>
                        Password Reset OTP · Tap to autofill <Text style={{ fontWeight: '800' }}>{DEMO_OTP}</Text>
                      </Text>
                    </Pressable>

                    <View style={styles.otpTwofoldRow}>
                      <View style={[styles.otpHalf, otpVerified && styles.otpHalfOk]}>
                        {[0, 1, 2].map((i) => (
                          <Text key={i} style={[styles.otpDigit, otpVerified && { color: '#FFF' }]}>
                            {otp[i] ?? '•'}
                          </Text>
                        ))}
                      </View>
                      <View style={[styles.otpHinge, otpVerified && { backgroundColor: '#10B981' }]} />
                      <View style={[styles.otpHalf, otpVerified && styles.otpHalfOk]}>
                        {[3, 4, 5].map((i) => (
                          <Text key={i} style={[styles.otpDigit, otpVerified && { color: '#FFF' }]}>
                            {otp[i] ?? '•'}
                          </Text>
                        ))}
                      </View>
                    </View>

                    <TextInput
                      value={otp}
                      onChangeText={handleOtpChange}
                      keyboardType="number-pad"
                      maxLength={6}
                      placeholder="Enter 6-digit OTP"
                      placeholderTextColor="#94A3B8"
                      style={[styles.input, { textAlign: 'center', letterSpacing: 4 }]}
                    />

                    {otpError && <Text style={[styles.errorText, { textAlign: 'center' }]}>{otpError}</Text>}
                    {otpVerified && <Text style={styles.verifiedText}>✓ OTP Verified</Text>}

                    <Pressable
                      onPress={() => {
                        if (otpVerified) setForgotStep('reset');
                        else handleOtpChange(otp);
                      }}
                      style={styles.primaryBtn}
                    >
                      <Text style={styles.primaryBtnText}>
                        {otpVerified ? 'Set New Password →' : 'Verify OTP'}
                      </Text>
                    </Pressable>
                  </>
                )}

                {forgotStep === 'reset' && (
                  <>
                    <Text style={styles.fieldLabel}>New Password</Text>
                    <TextInput
                      value={newPass}
                      onChangeText={setNewPass}
                      secureTextEntry
                      placeholder="Min 8 characters"
                      placeholderTextColor="#94A3B8"
                      style={styles.input}
                    />
                    <Text style={styles.fieldLabel}>Confirm Password</Text>
                    <TextInput
                      value={confirmPass}
                      onChangeText={setConfirmPass}
                      secureTextEntry
                      placeholder="Confirm password"
                      placeholderTextColor="#94A3B8"
                      style={styles.input}
                    />
                    {fieldErrors.password && <Text style={styles.errorText}>{fieldErrors.password}</Text>}
                    <Pressable onPress={handleResetPassword} style={styles.primaryBtn}>
                      <Text style={styles.primaryBtnText}>Save &amp; Return to Login</Text>
                    </Pressable>
                  </>
                )}

                <Pressable onPress={() => setForgotStep('none')} style={{ alignItems: 'center', marginTop: 8 }}>
                  <Text style={styles.forgotLink}>← Back to {cfg.label} Login</Text>
                </Pressable>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#181824' },
  scrollContent: { flexGrow: 1, backgroundColor: '#F4F4FA' },
  hero: { height: 220, justifyContent: 'space-between', padding: spacing[5] },
  heroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  badgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  heroTitleBlock: { marginBottom: 18 },
  heroTitle: { color: '#FFF', fontSize: 28, fontWeight: '800', letterSpacing: -0.6 },
  heroTitleAccent: { color: '#C4B5FD' },
  heroSub: { color: 'rgba(255,255,255,0.82)', fontSize: 13, marginTop: 4 },
  sheet: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -22,
    padding: spacing[5],
    paddingBottom: 36,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: '#F4F5FB',
    borderRadius: radii.pill,
    padding: 4,
    marginBottom: 12,
  },
  modeBtn: { flex: 1, paddingVertical: 8, borderRadius: radii.pill, alignItems: 'center' },
  modeBtnActive: { backgroundColor: '#FFFFFF' },
  modeText: { fontSize: 12.5, fontWeight: '700', color: '#64748B' },
  modeTextActive: { color: '#181824' },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#F4F5FB',
    borderRadius: radii.pill,
    padding: 4,
    marginBottom: 14,
  },
  segmentBtn: { flex: 1, paddingVertical: 8, borderRadius: radii.pill, alignItems: 'center' },
  segmentBtnActive: { backgroundColor: '#181824' },
  segmentText: { fontSize: 12, fontWeight: '700', color: '#475569' },
  segmentTextActive: { color: '#FFFFFF' },
  formBlock: { gap: 10 },
  fieldLabel: { fontSize: 11, fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.6 },
  input: {
    backgroundColor: '#F4F5FB',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14.5,
    fontWeight: '600',
    color: '#181824',
    borderWidth: 1,
    borderColor: 'rgba(24,24,36,0.08)',
  },
  inputError: { borderColor: '#F43F5E' },
  errorText: { fontSize: 11.5, fontWeight: '600', color: '#BE123C' },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F5FB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(24,24,36,0.08)',
    paddingRight: 8,
  },
  passwordInput: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14.5, fontWeight: '600', color: '#181824' },
  eyeBtn: { paddingHorizontal: 10, paddingVertical: 6 },
  eyeText: { fontSize: 12, fontWeight: '700', color: '#4F46E5' },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 4 },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: '#181824', borderColor: '#181824' },
  checkMark: { color: '#FFF', fontSize: 11, fontWeight: '800' },
  optionText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  forgotLink: { fontSize: 12, fontWeight: '700', color: '#4F46E5' },
  primaryBtn: {
    backgroundColor: '#181824',
    borderRadius: radii.pill,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryBtnText: { color: '#FFF', fontSize: 14.5, fontWeight: '700' },
  toastBanner: {
    backgroundColor: '#EEF0FF',
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  toastText: { fontSize: 12, fontWeight: '600', color: '#3730A3' },
  otpTwofoldRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginVertical: 4 },
  otpHalf: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: '#F4F5FB',
    borderRadius: 99,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(24,24,36,0.08)',
  },
  otpHalfOk: { backgroundColor: '#10B981', borderColor: '#10B981' },
  otpDigit: { fontSize: 22, fontWeight: '700', color: '#181824' },
  otpHinge: { width: 10, height: 3, borderRadius: 99, backgroundColor: '#181824' },
  verifiedText: { textAlign: 'center', fontSize: 13, fontWeight: '700', color: '#047857' },
});
