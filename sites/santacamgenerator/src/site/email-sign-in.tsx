import { SignInPanel } from './sign-in';

export function EmailSignIn({ onDone }: { onDone?: () => void }) {
  return <SignInPanel onDone={onDone ?? (() => {})} />;
}
