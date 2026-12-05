'use client';

import { SignInButton, SignUpButton } from '@clerk/nextjs';
import NightSteps from './NightSteps';
import { Cursor } from './Logo';

/** Shown on platform pages when the visitor is signed out. Same Clerk sign-in, brand voice. */
export default function SignInGate({ title = 'Войдите в аккаунт', text }: { title?: string; text?: string }) {
  return (
    <section className="relative flex min-h-[calc(100svh-7rem)] items-center overflow-hidden md:min-h-[calc(100svh-4rem)]">
      <NightSteps cx={78} cy={30} count={20} />
      <div className="container-apex relative py-16">
        <p className="label text-mist">Аккаунт Apex HQ</p>
        <h1 className="h-display mt-4 max-w-3xl text-[40px] md:text-[64px]">
          {title}
          <Cursor />
        </h1>
        <p className="mt-5 max-w-xl text-[17px] leading-[26px] text-mist">
          {text ?? 'Профиль участника Apex HQ. Регистрация занимает минуту: почта, Google или GitHub.'}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <SignUpButton mode="modal">
            <button type="button" className="btn btn-primary">
              Регистрация →
            </button>
          </SignUpButton>
          <SignInButton mode="modal">
            <button type="button" className="btn btn-ghost">
              Уже есть аккаунт — войти
            </button>
          </SignInButton>
        </div>
      </div>
    </section>
  );
}
