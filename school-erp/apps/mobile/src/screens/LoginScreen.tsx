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
  validateSignIn,
  type AuthRole,
  type FieldValidationErrors,
} from '@school-erp/auth';
import { radii, spacing } from '@school-erp/design-system';
import { AbstractLogoMark } from '../components/AbstractLogoMark';

interface LoginScreenProps {
  onAuthenticated: (role: AuthRole) => void;
}

type Mode = 'login' | 'signup';
type Step = 'details' | 'verify' | 'photo';

const ROLE_CONFIGS: Record<
  AuthRole,
  {
    label: string;
    demoEmail: string;
    idLabel: string;
    defaultId: string;
    extraLabel: string;
    extraOptions: string[];
    loginSubtitle: string;
    loginOption: string;
  }
> = {
  student: {
    label: 'Student',
    demoEmail: 'aarav.10a@oakridgeschool.edu',
    idLabel: 'Roll Number',
    defaultId: 'SCH-10A-001',
    extraLabel: 'Grade & Section',
    extraOptions: ['Grade 10-A', 'Grade 10-B', 'Grade 9-A', 'Grade 11-Sci'],
    loginSubtitle: 'Check live attendance, test results & leave.',
    loginOption: 'Keep student session active',
  },
  parent: {
    label: 'Parent',
    demoEmail: 'parent.mehta@oakridgeschool.edu',
    idLabel: 'Ward Roll No.',
    defaultId: 'SCH-10A-001',
    extraLabel: 'Relationship',
    extraOptions: ['Mother', 'Father', 'Guardian'],
    loginSubtitle: 'Track ward progress & AI parent call alerts.',
    loginOption: 'Enable AI call follow-up alerts',
  },
  teacher: {
    label: 'Teacher',
    demoEmail: 'priya.nair@oakridgeschool.edu',
    idLabel: 'School Code',
    defaultId: 'OAK-BLR-01',
    extraLabel: 'Department',
    extraOptions: ['Mathematics', 'Science', 'English', 'Admin'],
    loginSubtitle: 'Upload attendance & marks, approve leaves.',
    loginOption: 'Sync gradebook session',
  },
  super_admin: {
    label: 'Super Admin',
    demoEmail: 'principal@oakridgeschool.edu',
    idLabel: 'Campus Code',
    defaultId: 'OAK-HQ-01',
    extraLabel: 'Designation',
    extraOptions: ['Principal', 'Vice Principal', 'Director'],
    loginSubtitle: 'Oversee fees, staff, campuses & analytics.',
    loginOption: 'Require 2FA verification',
  },
};

const ROLES: AuthRole[] = ['student', 'parent', 'teacher', 'super_admin'];
const DEMO_OTP = '482913';
const AVATAR_PRESETS = ['AM', 'PN', 'ZK', 'KS', 'VR', 'RM'];

export function LoginScreen({ onAuthenticated }: LoginScreenProps) {
  const [mode, setMode] = useState<Mode>('login');
  const [step, setStep] = useState<Step>('details');
  const [role, setRole] = useState<AuthRole>('student');
  const [extraOption, setExtraOption] = useState(ROLE_CONFIGS.student.extraOptions[0]);
  const [optionChecked, setOptionChecked] = useState(true);

  const [email, setEmail] = useState(ROLE_CONFIGS.student.demoEmail);
  const [password, setPassword] = useState('oakridge123');
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState('');
  const [idCode, setIdCode] = useState(ROLE_CONFIGS.student.defaultId);
  const [handle, setHandle] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpVerified, setOtpVerified] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_PRESETS[0]);

  const [fieldErrors, setFieldErrors] = useState<FieldValidationErrors>({});
  const sheetAnim = useRef(new Animated.Value(0)).current;
  const stepAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(sheetAnim, { toValue: 1, duration: 380, useNativeDriver: true }).start();
  }, [sheetAnim]);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
  };

  const animateStep = (next: Step) => {
    stepAnim.setValue(0);
    setStep(next);
    Animated.spring(stepAnim, { toValue: 1, friction: 8, tension: 70, useNativeDriver: true }).start();
  };

  const switchRole = (next: AuthRole) => {
    triggerHaptic();
    setRole(next);
    const cfg = ROLE_CONFIGS[next];
    setEmail(cfg.demoEmail);
    setIdCode(cfg.defaultId);
    setExtraOption(cfg.extraOptions[0]);
    setFieldErrors({});
  };

  const handleLogin = () => {
    triggerHaptic();
    const errors = validateSignIn({ email, password });
    setFieldErrors(errors);
    if (hasValidationErrors(errors)) return;
    onAuthenticated(role);
  };

  const handleDetailsNext = () => {
    triggerHaptic();
    const errors: FieldValidationErrors = {};
    if (fullName.trim().length < 2) errors.fullName = 'Enter your full name.';
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;
    if (!idCode.trim()) errors.rollNumber = `Enter ${ROLE_CONFIGS[role].idLabel.toLowerCase()}.`;
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setOtp('');
    setOtpError(null);
    setOtpVerified(false);
    animateStep('verify');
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

  const cfg = ROLE_CONFIGS[role];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
          {/* Homepage-matched #181824 -> #27253B -> #3B355B Hero */}
          <View style={styles.hero}>
            <Image source={require('../../assets/campus-hero.jpg')} style={styles.heroImage} resizeMode="cover" />
            <LinearGradient
              colors={['rgba(24,24,36,0.92)', 'rgba(39,37,59,0.85)', 'rgba(59,53,91,0.78)']}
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
            {/* Log in / Sign up Mode Switch */}
            <View style={styles.modeSwitch}>
              {(['login', 'signup'] as const).map((m) => {
                const active = mode === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => {
                      triggerHaptic();
                      setMode(m);
                      setStep('details');
                      setFieldErrors({});
                    }}
                    style={[styles.modeBtn, active && styles.modeBtnActive]}
                  >
                    <Text style={[styles.modeText, active && styles.modeTextActive]}>
                      {m === 'login' ? 'Log in' : 'Sign up'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* 4-Role Selector */}
            <View style={styles.segment}>
              {ROLES.map((r) => {
                const active = role === r;
                return (
                  <Pressable
                    key={r}
                    onPress={() => switchRole(r)}
                    style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                  >
                    <Text style={[styles.segmentText, active && styles.segmentTextActive]} numberOfLines={1}>
                      {ROLE_CONFIGS[r].label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {mode === 'login' ? (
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

                <Pressable onPress={handleLogin} style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Log in as {cfg.label}</Text>
                </Pressable>
              </View>
            ) : (
              <Animated.View
                style={[
                  styles.formBlock,
                  {
                    opacity: stepAnim,
                    transform: [
                      {
                        translateY: stepAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {/* Stepper */}
                <View style={styles.stepperRow}>
                  {(['details', 'verify', 'photo'] as const).map((s, idx) => {
                    const done =
                      (step === 'verify' && idx === 0) || (step === 'photo' && idx < 2);
                    const active = step === s;
                    return (
                      <View key={s} style={styles.stepCol}>
                        <View
                          style={[
                            styles.stepBar,
                            active && { backgroundColor: '#181824' },
                            done && { backgroundColor: '#10B981' },
                          ]}
                        />
                        <Text style={[styles.stepLabel, (active || done) && { color: '#181824' }]}>
                          {idx + 1}. {s === 'details' ? 'Details' : s === 'verify' ? 'OTP' : 'Photo'}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                {step === 'details' && (
                  <View style={{ gap: 10 }}>
                    <Text style={styles.fieldLabel}>Full Name</Text>
                    <TextInput
                      value={fullName}
                      onChangeText={setFullName}
                      placeholder="Aarav Mehta"
                      placeholderTextColor="#94A3B8"
                      style={[styles.input, fieldErrors.fullName && styles.inputError]}
                    />
                    {fieldErrors.fullName && <Text style={styles.errorText}>{fieldErrors.fullName}</Text>}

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

                    <Text style={styles.fieldLabel}>{cfg.idLabel}</Text>
                    <TextInput
                      value={idCode}
                      onChangeText={setIdCode}
                      placeholder={cfg.defaultId}
                      placeholderTextColor="#94A3B8"
                      style={[styles.input, fieldErrors.rollNumber && styles.inputError]}
                    />

                    <Text style={styles.fieldLabel}>{cfg.extraLabel}</Text>
                    <View style={styles.chipRow}>
                      {cfg.extraOptions.map((opt) => {
                        const on = extraOption === opt;
                        return (
                          <Pressable
                            key={opt}
                            onPress={() => {
                              triggerHaptic();
                              setExtraOption(opt);
                            }}
                            style={[styles.chip, on && styles.chipActive]}
                          >
                            <Text style={[styles.chipText, on && styles.chipTextActive]}>{opt}</Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    <Pressable onPress={handleDetailsNext} style={[styles.primaryBtn, { marginTop: 8 }]}>
                      <Text style={styles.primaryBtnText}>Continue to Verify →</Text>
                    </Pressable>
                  </View>
                )}

                {step === 'verify' && (
                  <View style={{ gap: 12 }}>
                    <Pressable
                      onPress={() => handleOtpChange(DEMO_OTP)}
                      style={styles.toastBanner}
                    >
                      <Text style={styles.toastText}>
                        Oakridge Verification · Tap to autofill <Text style={{ fontWeight: '800' }}>{DEMO_OTP}</Text>
                      </Text>
                    </Pressable>

                    {/* Twofold-style Split 3+3 Capsule OTP */}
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
                      placeholder="Enter 6-digit code"
                      placeholderTextColor="#94A3B8"
                      style={[styles.input, { textAlign: 'center', letterSpacing: 4 }]}
                    />

                    {otpError && <Text style={[styles.errorText, { textAlign: 'center' }]}>{otpError}</Text>}
                    {otpVerified && (
                      <Text style={styles.verifiedText}>✓ Email verified</Text>
                    )}

                    <Pressable
                      onPress={() => {
                        if (otpVerified) animateStep('photo');
                        else handleOtpChange(otp);
                      }}
                      style={styles.primaryBtn}
                    >
                      <Text style={styles.primaryBtnText}>
                        {otpVerified ? 'Continue to Photo →' : 'Verify Code'}
                      </Text>
                    </Pressable>
                  </View>
                )}

                {step === 'photo' && (
                  <View style={{ gap: 14 }}>
                    <View style={styles.idPreviewCard}>
                      <View style={styles.idPreviewAvatar}>
                        <Text style={styles.idPreviewAvatarText}>
                          {(fullName.trim().slice(0, 2) || selectedAvatar).toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.idPreviewName}>{fullName || 'Oakridge Member'}</Text>
                        <Text style={styles.idPreviewMeta}>
                          {cfg.label} · {idCode} · {extraOption}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.fieldLabel}>Pick Campus Avatar</Text>
                    <View style={styles.avatarRow}>
                      {AVATAR_PRESETS.map((av) => {
                        const on = selectedAvatar === av;
                        return (
                          <Pressable
                            key={av}
                            onPress={() => {
                              triggerHaptic();
                              setSelectedAvatar(av);
                            }}
                            style={[styles.avatarBtn, on && styles.avatarBtnOn]}
                          >
                            <Text style={[styles.avatarBtnText, on && { color: '#FFF' }]}>{av}</Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    <Pressable
                      onPress={() => {
                        triggerHaptic();
                        onAuthenticated(role);
                      }}
                      style={styles.primaryBtn}
                    >
                      <Text style={styles.primaryBtnText}>Create {cfg.label} Account</Text>
                    </Pressable>
                  </View>
                )}
              </Animated.View>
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
  modeText: { fontSize: 13, fontWeight: '700', color: '#64748B' },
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
  segmentText: { fontSize: 11.5, fontWeight: '700', color: '#475569' },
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
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 4 },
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
  optionText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  primaryBtn: {
    backgroundColor: '#181824',
    borderRadius: radii.pill,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryBtnText: { color: '#FFF', fontSize: 14.5, fontWeight: '700' },
  stepperRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  stepCol: { flex: 1, gap: 4 },
  stepBar: { height: 4, borderRadius: 99, backgroundColor: '#E2E8F0' },
  stepLabel: { fontSize: 11, fontWeight: '700', color: '#94A3B8' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    backgroundColor: '#F4F5FB',
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(24,24,36,0.08)',
  },
  chipActive: { backgroundColor: '#EEF0FF', borderColor: '#4F46E5' },
  chipText: { fontSize: 11.5, fontWeight: '700', color: '#475569' },
  chipTextActive: { color: '#3730A3' },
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
  idPreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#181824',
    borderRadius: 18,
    padding: 14,
  },
  idPreviewAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  idPreviewAvatarText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  idPreviewName: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  idPreviewMeta: { color: '#CBD5E1', fontSize: 11.5, marginTop: 2 },
  avatarRow: { flexDirection: 'row', justifyContent: 'space-between' },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F4F5FB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(24,24,36,0.1)',
  },
  avatarBtnOn: { backgroundColor: '#181824', borderColor: '#4F46E5' },
  avatarBtnText: { fontSize: 12.5, fontWeight: '800', color: '#181824' },
});
