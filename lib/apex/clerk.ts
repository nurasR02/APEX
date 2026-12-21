import { ruRU } from '@clerk/localizations';

/**
 * Clerk sign-in / sign-up windows in brand colours (brandbook v4): night background,
 * paper text, signal red primary button with ink text, straight corners, no shadows.
 * Element-level tweaks (no gradient on the button, input focus line) live in globals.css (.cl-*).
 */
export const clerkAppearance = {
  variables: {
    colorPrimary: '#E3120B',
    colorPrimaryForeground: '#0A0A0A',
    colorBackground: '#120F1A',
    colorForeground: '#F2EFEA',
    colorMutedForeground: '#8E8296',
    colorMuted: '#1C0C1A',
    colorInput: '#16121F',
    colorInputForeground: '#F2EFEA',
    colorNeutral: '#F2EFEA',
    colorBorder: 'rgba(242, 239, 234, 0.22)',
    colorRing: 'rgba(227, 18, 11, 0.6)',
    colorModalBackdrop: 'rgba(5, 6, 10, 0.85)',
    colorDanger: '#D6372A',
    colorShadow: 'transparent',
    borderRadius: '0px',
    fontFamily: 'var(--font-inter), system-ui, sans-serif',
    fontFamilyButtons: 'var(--font-anonymous), ui-monospace, monospace',
  },
};

/** Russian texts; the window titles say "Apex HQ" instead of the Clerk application name. */
export const clerkLocalization = {
  ...ruRU,
  formFieldInputPlaceholder__signUpPassword: 'Придумайте пароль',
  signIn: {
    ...ruRU.signIn,
    start: {
      ...ruRU.signIn?.start,
      title: 'Вход в Apex HQ',
      subtitle: 'Задачи, арена и ваш профиль',
    },
  },
  signUp: {
    ...ruRU.signUp,
    start: {
      ...ruRU.signUp?.start,
      title: 'Регистрация в Apex HQ',
      subtitle: 'Аккаунт на сайте: задачи, арена и профиль',
    },
  },
};
