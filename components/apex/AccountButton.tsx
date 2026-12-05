'use client';

import Link from 'next/link';
import { SignInButton, SignUpButton, useUser } from '@clerk/nextjs';
import Identicon from './profile/Identicon';

/**
 * Account entries in the headers. Guests get two buttons, as in the header design:
 * "Регистрация" (Clerk sign-up — an account on the site, not the hackathon application)
 * and "Войти" (Clerk sign-in). Once signed in both collapse into "Профиль" with the
 * generated avatar, the same one the profile page draws from the same name.
 * Uses only useUser/SignUpButton/SignInButton so it works the same across Clerk SDK versions.
 */
export default function AccountButton({
  tone = 'primary',
  className = '',
}: {
  tone?: 'primary' | 'ghost';
  className?: string;
}) {
  const { isLoaded, isSignedIn, user } = useUser();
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
    const name = user?.username || user?.firstName || user?.emailAddresses[0]?.emailAddress || 'Без имени';
    return (
      <Link
        href="/dashboard"
        className={`inline-flex shrink-0 items-center justify-center gap-3 border-[1.5px] border-paper px-3 py-[7px] text-[14px] font-semibold text-paper transition-colors hover:bg-paper/10 ${className}`}
      >
        <Identicon name={name} className="h-7 w-7" />
        Профиль
      </Link>
    );
  }

  return (
    <>
      <SignUpButton mode="modal">
        <button type="button" className={`btn btn-ghost ${size} ${className}`}>
          Регистрация
        </button>
      </SignUpButton>
      <SignInButton mode="modal">
        <button type="button" className={`btn ${tone === 'primary' ? 'btn-primary' : 'btn-ghost'} ${size} ${className}`}>
          Войти
        </button>
      </SignInButton>
    </>
  );
}
