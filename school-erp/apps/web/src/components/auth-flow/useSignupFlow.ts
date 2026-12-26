'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { validateEmail, type AuthRole } from '@school-erp/auth';
import { AVATARS, PERSONA_BY_ROLE, ROLE_CONFIGS } from './data';
import { clampCrop, cropToDataUrl, type CropState } from './crop';
import { EDITOR } from './layout';
import {
  CHECK_MS,
  USERNAME_RULE,
  checkUsername,
  createAccount,
  logIn,
  sendCode,
  suggestUsernames,
  uploadAvatar,
  verifyCode,
} from './service';
import {
  enterPage,
  flyAvatar,
  flyCrop,
  placePanel,
  shake,
  slidePanel,
  stepChange,
  takeover,
} from './choreography';
import type { OtpTwofoldHandle } from './otp-twofold/OtpTwofold';

export type Mode = 'login' | 'signup';
export type Step = 'details' | 'verify' | 'photo';
export type FieldId =
  | 'name'
  | 'email'
  | 'username'
  | 'idCode'
  | 'code'
  | 'login-email'
  | 'login-password';
export type UStatus = 'idle' | 'checking' | 'taken' | 'available' | 'invalid';
export type Finale = null | 'signup' | 'login';
export const STEPS: Step[] = ['details', 'verify', 'photo'];
export const STEP_LABELS = ['Details', 'Verify', 'Photo'];

export interface Photo {
  src: string;
  kind: 'upload' | 'avatar';
  id?: string;
}

export interface UploadState {
  status: 'idle' | 'uploading' | 'done';
  progress: number;
  size: number;
}

export interface AccountResult {
  name: string;
  email: string;
  username: string;
  role: AuthRole;
  idCode: string;
  extraOption: string;
  photo: string | null;
}

const wait = (s: number, fn: () => void) => gsap.delayedCall(s, fn);

export function useSignupFlow({
  particles,
  onAccount,
}: {
  particles: boolean;
  onAccount?: (a: AccountResult, via: 'signup' | 'login') => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const otpRef = useRef<OtpTwofoldHandle>(null);
  const reduce = useReducedMotion() ?? false;

  const [mode, setModeS] = useState<Mode>('login');
  const [step, setStepS] = useState<Step>('details');
  const [role, setRole] = useState<AuthRole>('student');
  const [extraOption, setExtraOption] = useState<string>(ROLE_CONFIGS.student.extraOptions[0]);
  const [rememberOption, setRememberOption] = useState(true);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [idCode, setIdCode] = useState(ROLE_CONFIGS.student.defaultId);
  const [emailVerified, setEmailVerified] = useState(false);
  const [sending, setSending] = useState(false);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [cardPhoto, setCardPhoto] = useState<string | null>(null);
  const [upload, setUpload] = useState<UploadState>({ status: 'idle', progress: 0, size: 0 });
  const [editor, setEditorS] = useState<CropState | null>(null);
  const [panning, setPanning] = useState(false);
  const [dropHover, setDropHover] = useState(false);
  const [username, setUsername] = useState('');
  const [uStatus, setUStatus] = useState<UStatus>('idle');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [code, setCode] = useState('');
  const [codeStatus, setCodeStatus] = useState<'idle' | 'verifying' | 'wrong' | 'ok'>('idle');
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState(false);
  const [resendLeft, setResendLeft] = useState(0);

  const [loginEmail, setLoginEmail] = useState(ROLE_CONFIGS.student.demoEmail);
  const [loginPassword, setLoginPassword] = useState('oakridge123');
  const [showPassword, setShowPassword] = useState(false);
  const [loginStatus, setLoginStatus] = useState<'idle' | 'loading' | 'wrong' | 'ok'>('idle');
  const [errors, setErrors] = useState<Partial<Record<FieldId | 'photo', string>>>({});
  const [focus, setFocusS] = useState<FieldId | null>(null);
  const [finale, setFinale] = useState<Finale>(null);
  const [leaving, setLeaving] = useState(false);
  const [announce, setAnnounce] = useState('');

  const v = useRef({
    mode: 'login' as Mode,
    step: 'details' as Step,
    focus: null as FieldId | null,
    name: '',
    email: '',
    idCode: ROLE_CONFIGS.student.defaultId,
    username: '',
    code: '',
    loginEmail: ROLE_CONFIGS.student.demoEmail,
    loginPassword: 'oakridge123',
    photo: null as Photo | null,
    uStatus: 'idle' as UStatus,
    busy: false,
    finale: null as Finale,
    uploading: false,
    codeWrong: false,
    loginWrong: false,
    pendingNext: false,
  });

  const editorRef = useRef<CropState | null>(null);
  const pan = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const live = useRef(new Set<gsap.core.Animation>());
  const checkTimer = useRef<number | null>(null);
  const checkSeq = useRef(0);
  const resendTimer = useRef<number | null>(null);
  const objectUrl = useRef<string | null>(null);
  const cb = useRef({ onAccount });
  cb.current = { onAccount };

  const track = <T extends gsap.core.Animation>(a: T) => {
    live.current.add(a);
    a.eventCallback('onComplete', () => live.current.delete(a));
    return a;
  };
  const root = () => rootRef.current;
  const setMode = (m: Mode) => ((v.current.mode = m), setModeS(m));
  const setStep = (s: Step) => ((v.current.step = s), setStepS(s));
  const setFocus = (f: FieldId | null) => ((v.current.focus = f), setFocusS(f));
  const setEditor = (e: CropState | null) => ((editorRef.current = e), setEditorS(e));
  const clearError = (k: FieldId | 'photo') =>
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));

  const fail = (k: FieldId | 'photo', msg: string, target: string) => {
    setErrors((e) => ({ ...e, [k]: msg }));
    const el = root()?.querySelector<HTMLElement>(target);
    if (el) track(shake(el, reduce));
    setAnnounce(msg);
  };

  useEffect(() => {
    const r = root();
    if (!r) return;
    placePanel(r, 'login');
    const tl = track(enterPage(r, reduce));
    return () => void tl.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      live.current.forEach((a) => a.kill());
      if (checkTimer.current) window.clearTimeout(checkTimer.current);
      if (resendTimer.current) window.clearInterval(resendTimer.current);
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    },
    [],
  );

  function switchRole(next: AuthRole) {
    if (next === role) return;
    setRole(next);
    const cfg = ROLE_CONFIGS[next];
    v.current.loginEmail = cfg.demoEmail;
    setLoginEmail(cfg.demoEmail);
    v.current.idCode = cfg.defaultId;
    setIdCode(cfg.defaultId);
    setExtraOption(cfg.extraOptions[0]);
    setErrors({});
    setLoginStatus('idle');
    v.current.loginWrong = false;
  }

  function setValue(field: FieldId, value: string) {
    switch (field) {
      case 'name':
        v.current.name = value;
        setName(value);
        clearError('name');
        break;
      case 'email':
        v.current.email = value;
        setEmail(value);
        clearError('email');
        break;
      case 'idCode':
        v.current.idCode = value;
        setIdCode(value);
        clearError('idCode');
        break;
      case 'username': {
        const clean = value
          .toLowerCase()
          .replace(/[^a-z0-9._]/g, '')
          .slice(0, 20);
        v.current.username = clean;
        v.current.pendingNext = false;
        setUsername(clean);
        clearError('username');
        scheduleCheck(clean);
        break;
      }
      case 'code': {
        const clean = value.replace(/\D/g, '').slice(0, 6);
        v.current.code = clean;
        setCode(clean);
        if (v.current.codeWrong) {
          v.current.codeWrong = false;
          setCodeStatus('idle');
        }
        break;
      }
      case 'login-email':
        v.current.loginEmail = value;
        setLoginEmail(value);
        clearError('login-email');
        if (v.current.loginWrong) {
          v.current.loginWrong = false;
          setLoginStatus('idle');
        }
        break;
      case 'login-password':
        v.current.loginPassword = value;
        setLoginPassword(value);
        clearError('login-password');
        if (v.current.loginWrong) {
          v.current.loginWrong = false;
          setLoginStatus('idle');
        }
        break;
    }
  }

  function scheduleCheck(u: string) {
    if (checkTimer.current) window.clearTimeout(checkTimer.current);
    const seq = ++checkSeq.current;
    setSuggestions([]);
    if (!u) {
      v.current.uStatus = 'idle';
      setUStatus('idle');
      return;
    }
    if (!USERNAME_RULE.test(u)) {
      v.current.uStatus = u.length < 3 ? 'idle' : 'invalid';
      setUStatus(v.current.uStatus);
      return;
    }
    v.current.uStatus = 'checking';
    setUStatus('checking');
    checkTimer.current = window.setTimeout(() => {
      checkUsername(u).then((res) => {
        if (seq !== checkSeq.current) return;
        v.current.uStatus = res;
        setUStatus(res);
        if (res === 'taken') setSuggestions(suggestUsernames(v.current.name, u));
        if (res === 'available' && v.current.pendingNext) {
          v.current.pendingNext = false;
          submitDetails();
        }
      });
    }, 120);
  }

  function pickSuggestion(u: string) {
    checkSeq.current++;
    v.current.username = u;
    v.current.uStatus = 'available';
    setUsername(u);
    setUStatus('available');
    setSuggestions([]);
    clearError('username');
  }

  function toggle(to?: Mode) {
    const next: Mode = to ?? (v.current.mode === 'login' ? 'signup' : 'login');
    if (next === v.current.mode || v.current.finale) return;
    setMode(next);
    setFocus(null);
    setErrors({});
    setToast(false);
    const r = root();
    if (r) track(slidePanel(r, next, reduce));
    setAnnounce(next === 'signup' ? 'Create an account' : 'Log in');
  }

  function startResend() {
    if (resendTimer.current) window.clearInterval(resendTimer.current);
    setResendLeft(30);
    resendTimer.current = window.setInterval(() => {
      setResendLeft((s) => {
        if (s <= 1) {
          window.clearInterval(resendTimer.current!);
          resendTimer.current = null;
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  }

  function next() {
    if (v.current.busy || v.current.finale) return;
    if (v.current.mode === 'login') return submitLogin();
    if (v.current.step === 'details') return submitDetails();
    if (v.current.step === 'verify') return submitCode();
    return submitCreate();
  }

  function submitDetails() {
    if (v.current.name.trim().length < 2) {
      return fail('name', 'Enter your full name', '[data-part="field-name"]');
    }
    const emailErr = validateEmail(v.current.email);
    if (emailErr) {
      return fail('email', 'Enter a valid school email', '[data-part="field-email"]');
    }
    if (!v.current.idCode.trim()) {
      return fail('idCode', `Enter your ${ROLE_CONFIGS[role].idLabel.toLowerCase()}`, '[data-part="field-idCode"]');
    }
    const u = v.current.username;
    if (v.current.uStatus === 'checking') {
      v.current.pendingNext = true;
      return;
    }
    if (!USERNAME_RULE.test(u) || v.current.uStatus === 'invalid') {
      return fail('username', '3–20 letters, numbers, . or _', '[data-part="field-username"]');
    }
    if (v.current.uStatus === 'taken') {
      return fail('username', 'Handle taken — pick one below', '[data-part="field-username"]');
    }

    v.current.busy = true;
    setSending(true);
    sendCode(v.current.email).then(() => {
      v.current.busy = false;
      setSending(false);
      setStep('verify');
      setFocus('code');
      startResend();
      const r = root();
      if (r) track(stepChange(r, 'details', 'verify', reduce));
      track(wait(0.65, () => setToast(true)));
      track(wait(0.75, () => otpRef.current?.focus()));
      setAnnounce('Verification code sent');
    });
  }

  function markVerifiedAndAdvance(autoAdvance = false) {
    setCodeStatus('ok');
    setEmailVerified(true);
    setToast(false);
    if (autoAdvance) {
      const r = root();
      setStep('photo');
      setFocus(null);
      if (r) track(stepChange(r, 'verify', 'photo', reduce));
      setAnnounce('Email verified. Add a profile photo.');
    }
  }

  function submitCode() {
    if (v.current.step === 'verify') {
      otpRef.current?.submit();
    }
  }

  function submitCreate() {
    if (v.current.uploading) return;
    if (!v.current.photo) {
      return fail('photo', 'Add a photo or pick an avatar', '[data-part="photo-circle"]');
    }
    v.current.busy = true;
    setCreating(true);
    createAccount({
      name: v.current.name,
      email: v.current.email,
      username: v.current.username,
      role,
    }).then(() => {
      v.current.busy = false;
      setCreating(false);
      v.current.finale = 'signup';
      setFinale('signup');
      setFocus(null);
      const r = root();
      if (r) track(takeover(r, 'signup', particles, reduce));
      setAnnounce(`Welcome to Oakridge ERP, ${v.current.name}`);
      window.setTimeout(() => {
        setLeaving(true);
        window.setTimeout(() => {
          cb.current.onAccount?.(
            {
              name: v.current.name,
              email: v.current.email,
              username: v.current.username,
              role,
              idCode: v.current.idCode,
              extraOption,
              photo: v.current.photo?.src ?? null,
            },
            'signup',
          );
        }, 280);
      }, 1150);
    });
  }

  function submitLogin() {
    const emailErr = validateEmail(v.current.loginEmail);
    if (emailErr) {
      return fail('login-email', 'Enter a valid email', '[data-part="field-login-email"]');
    }
    if (!v.current.loginPassword) {
      return fail('login-password', 'Enter your password', '[data-part="field-login-password"]');
    }
    v.current.busy = true;
    setLoginStatus('loading');
    logIn(v.current.loginEmail, v.current.loginPassword, role).then(({ ok, role: authedRole }) => {
      v.current.busy = false;
      if (!ok) {
        v.current.loginWrong = true;
        setLoginStatus('wrong');
        const el = root()?.querySelector<HTMLElement>('[data-part="field-login-password"]');
        if (el) track(shake(el, reduce));
        setAnnounce('Incorrect password');
        return;
      }
      const persona = PERSONA_BY_ROLE[authedRole];
      setRole(authedRole);
      setLoginStatus('ok');
      setCardPhoto('/student-avatar.jpg');
      v.current.finale = 'login';
      setFinale('login');
      setFocus(null);
      const r = root();
      if (r) track(takeover(r, 'login', particles, reduce));
      setAnnounce(`Welcome back, ${persona.name}`);
      window.setTimeout(() => {
        setLeaving(true);
        window.setTimeout(() => {
          cb.current.onAccount?.(
            {
              name: persona.name,
              email: v.current.loginEmail.trim(),
              username: persona.username,
              role: authedRole,
              idCode: persona.idCode,
              extraOption: persona.extra,
              photo: '/student-avatar.jpg',
            },
            'login',
          );
        }, 280);
      }, 1150);
    });
  }

  function uploadPhoto(file: File) {
    if (v.current.uploading || !file.type.startsWith('image/')) return;
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    const url = URL.createObjectURL(file);
    objectUrl.current = url;
    const probe = new Image();
    probe.onload = () => {
      const w = probe.naturalWidth || 800;
      const h = probe.naturalHeight || 800;
      setEditor(
        clampCrop({
          src: url,
          name: file.name,
          size: file.size,
          w,
          h,
          dims: `${w} × ${h}`,
          zoom: 1,
          x: 0,
          y: 0,
        }),
      );
    };
    probe.src = url;
  }

  function openCropWithPan(clientX: number, clientY: number) {
    const e = editorRef.current;
    if (!e) return;
    if (!pan.current) {
      setPanning(true);
      pan.current = { px: clientX, py: clientY, x: e.x, y: e.y };
      return;
    }
    const r = root();
    const k = r ? r.getBoundingClientRect().width / r.offsetWidth || 1 : 1;
    const dx = (clientX - pan.current.px) / k;
    const dy = (clientY - pan.current.py) / k;
    setEditor(clampCrop({ ...e, x: pan.current.x + dx, y: pan.current.y + dy }));
  }

  function panEnd() {
    pan.current = null;
    setPanning(false);
  }

  function setZoom(z: number) {
    const e = editorRef.current;
    if (!e) return;
    setEditor(clampCrop({ ...e, zoom: z }));
  }

  function zoomTo(clientX: number) {
    const trackEl = root()?.querySelector<HTMLElement>('[data-part="zoom-track"]');
    if (!trackEl) return;
    const r = trackEl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    setZoom(1 + p * (EDITOR.MAX_ZOOM - 1));
  }

  function saveCrop() {
    const e = editorRef.current;
    const img = root()?.querySelector<HTMLImageElement>('[data-part="editor-img"]');
    if (!e || !img) return;
    const dataUrl = cropToDataUrl(img, e);
    const size = e.size;
    const finish = () => {
      setEditor(null);
      pan.current = null;
      setPanning(false);
      clearError('photo');
      const nextP: Photo = { src: dataUrl, kind: 'upload' };
      v.current.photo = nextP;
      v.current.uploading = true;
      setPhoto(nextP);
      setUpload({ status: 'uploading', progress: 0, size });
      uploadAvatar(dataUrl, (p) => setUpload({ status: 'uploading', progress: p, size })).then(() => {
        v.current.uploading = false;
        setUpload({ status: 'done', progress: 1, size });
        const r = root();
        if (r) track(flyAvatar(r, '[data-part="photo-circle"]', dataUrl, reduce, () => setCardPhoto(dataUrl)));
      });
    };
    const r = root();
    if (r) track(flyCrop(r, dataUrl, reduce, finish));
    else finish();
  }

  function cancelCrop() {
    setEditor(null);
    pan.current = null;
    setPanning(false);
  }

  function pickAvatar(id: string) {
    const av = AVATARS.find((a) => a.id === id);
    if (!av || v.current.uploading) return;
    clearError('photo');
    const nextP: Photo = { src: av.src, kind: 'avatar', id };
    v.current.photo = nextP;
    setPhoto(nextP);
    setUpload({ status: 'idle', progress: 0, size: 0 });
    const r = root();
    if (r) track(flyAvatar(r, `[data-avatar="${id}"]`, av.src, reduce, () => setCardPhoto(av.src)));
  }

  return {
    rootRef,
    otpRef,
    mode,
    step,
    stepIndex: finale ? 3 : STEPS.indexOf(step),
    role,
    switchRole,
    extraOption,
    setExtraOption,
    rememberOption,
    setRememberOption,
    name,
    email,
    idCode,
    emailVerified,
    sending,
    photo,
    cardPhoto,
    upload,
    editor,
    panning,
    dropHover,
    setDropHover,
    username,
    uStatus,
    suggestions,
    code,
    codeStatus,
    creating,
    toast,
    setToast,
    resendLeft,
    loginEmail,
    loginPassword,
    showPassword,
    loginStatus,
    errors,
    focus,
    finale,
    leaving,
    announce,
    setFocus,
    setValue,
    setZoom,
    resend: () => {
      if (resendLeft > 0) return;
      startResend();
      setToast(true);
    },
    changeEmail: () => {
      otpRef.current?.reset();
      setStep('details');
      setFocus('email');
      setToast(false);
      const r = root();
      if (r) track(stepChange(r, 'verify', 'details', reduce));
    },
    verifyCodeCheck: verifyCode,
    markVerifiedAndAdvance,
    handle: {
      toggle,
      next,
      uploadPhoto,
      panMove: openCropWithPan,
      panEnd,
      zoomTo,
      saveCrop,
      cancelCrop,
      pickAvatar,
      pickSuggestion,
      toggleShowPassword: () => setShowPassword((s) => !s),
    },
  };
}

export type SignupFlow = ReturnType<typeof useSignupFlow>;
