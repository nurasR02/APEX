'use client';

import Link from 'next/link';
import { SignUpButton, useUser } from '@clerk/nextjs';

/**
 * Account entry in the headers: "Регистрация" for guests (Clerk sign-up — an account on the site,
 * not the hackathon application), "Профиль" once signed in.
 * Uses only useUser/SignUpButton so it works the same across Clerk SDK versions.
 */
export default function AccountButton({
  tone = 'primary',
  className = '',
}: {
  tone?: 'primary' | 'ghost';
  className?: string;
}) {
  const { isLoaded, isSignedIn } = useUser();
  const size = '!min-h-10 !px-5 !text-[13px]';

  // Until Clerk has loaded (or if it fails to load) the button still works: the profile page shows sign-up.
  if (!isLoaded) {
    return (
      <Link href="/dashboard" className={`btn ${tone === 'primary' ? 'btn-primary' : 'btn-ghost'} ${size} ${className}`}>
        Регистрация
      </Link>
    );
  }

  if (isSignedIn) {
    return (
      <Link href="/dashboard" className={`btn btn-ghost ${size} ${className}`}>
        Профиль
      </Link>
    );
  }

  return (
    <SignUpButton mode="modal">
      <button type="button" className={`btn ${tone === 'primary' ? 'btn-primary' : 'btn-ghost'} ${size} ${className}`}>
        Регистрация
      </button>
    </SignUpButton>
  );
}
