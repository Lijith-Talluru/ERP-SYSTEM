'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import type { AuthRole } from '@school-erp/auth';
import { useSchoolErp } from '@/lib/SchoolErpContext';
import { SignupFlowWeb } from '../auth-flow/SignupFlowWeb';
import type { AccountResult } from '../auth-flow/useSignupFlow';

export function AuthLoginScreen({
  embedded = false,
  onAuthenticated,
}: {
  embedded?: boolean;
  onAuthenticated?: (role: AuthRole) => void;
}) {
  const router = useRouter();
  const { signInUser } = useSchoolErp();

  const handleAccount = (account: AccountResult) => {
    signInUser(account);
    if (onAuthenticated) {
      onAuthenticated(account.role);
      return;
    }
    router.push('/');
  };

  if (embedded) {
    return (
      <div className="py-2">
        <SignupFlowWeb particles onAccount={handleAccount} />
      </div>
    );
  }

  return (
    <main className="min-h-screen aurora-canvas flex items-center justify-center p-3 sm:p-6">
      <SignupFlowWeb particles onAccount={handleAccount} />
    </main>
  );
}
