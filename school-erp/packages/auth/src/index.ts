export type AuthRole = 'student' | 'parent' | 'teacher' | 'admin' | 'super_admin';
export type AuthMode = 'signin' | 'signup' | 'forgot';

export interface FieldValidationErrors {
  email?: string;
  password?: string;
  fullName?: string;
  rollNumber?: string;
  schoolCode?: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface SignUpInput {
  role: AuthRole;
  fullName: string;
  email: string;
  password: string;
  rollNumber?: string;
  schoolCode?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid school or parent email address.';
  return undefined;
}

export function validatePassword(password: string, isSignUp = false): string | undefined {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters long.';
  if (isSignUp && password.length < 8) return 'Password must be at least 8 characters long.';
  return undefined;
}

export function validateSignIn(input: SignInInput): FieldValidationErrors {
  const errors: FieldValidationErrors = {};
  const emailErr = validateEmail(input.email);
  if (emailErr) errors.email = emailErr;
  const passErr = validatePassword(input.password, false);
  if (passErr) errors.password = passErr;
  return errors;
}

export function validateSignUp(input: SignUpInput): FieldValidationErrors {
  const errors: FieldValidationErrors = {};
  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Full name is required.';
  }
  const emailErr = validateEmail(input.email);
  if (emailErr) errors.email = emailErr;
  const passErr = validatePassword(input.password, true);
  if (passErr) errors.password = passErr;
  if ((input.role === 'student' || input.role === 'parent') && !input.rollNumber?.trim()) {
    errors.rollNumber = 'Student roll number is required.';
  }
  if (input.role === 'teacher' && !input.schoolCode?.trim()) {
    errors.schoolCode = 'School code is required.';
  }
  return errors;
}

export function hasValidationErrors(errors: FieldValidationErrors): boolean {
  return Object.values(errors).some(Boolean);
}

export function getDestinationForRole(role: AuthRole): string {
  switch (role) {
    case 'student':
    case 'parent':
      return '/student';
    case 'teacher':
      return '/teacher';
    case 'admin':
      return '/admin';
    case 'super_admin':
      return '/super-admin';
  }
}
