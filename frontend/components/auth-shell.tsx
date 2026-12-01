import Link from 'next/link';
import Image from 'next/image';

export function LogoSlot() {
  return (
    <Link href="/" aria-label="Roommate Finder home" className="logo-slot" data-asset-slot="brand-logo">
      <Image src="/brand/RMF_logo.svg" alt="Roommate Finder" style={{ height: 60, width: 'auto' }} width={40} height={40} />
    </Link>
  );
}
export function AuthShell({ children, variant, title, subtitle }: {
  children: React.ReactNode; variant: 'role' | 'login' | 'signup' | 'forgot' | 'otp' | 'reset'; title: string; subtitle: string;
}) {
  const card = <section className={`auth-card ${variant}-card`}>
    <LogoSlot />
    <h1>{title}</h1><p className="auth-subtitle">{subtitle}</p>{children}
  </section>;
  if (variant === 'role' || variant === 'forgot' || variant === 'otp' || variant === 'reset') {
    return <main className={`auth-page ${variant}-page role-split-layout`} data-auth-path={{ role: '/role-selection', forgot: '/forgot-password', otp: '/verify-email', reset: '/reset-password' }[variant]}>
      <div className="role-form-panel">{card}</div>
      <div className="role-image-panel">
        {variant === 'otp' && (
          <p className="login-image-welcome">Almost there.<br />A little security goes a long way.</p>
        )}
        {variant === 'reset' && (
          <p className="login-image-welcome">A little reset. A fresh start.<br />Your journey continues here.</p>
        )}
        {variant === 'forgot' && (
          <p className="login-image-welcome">Don&apos;t worry,<br />let&apos;s get you back in safely</p>
        )}
        {variant === 'role' && <div className="role-image-copy">
          <h2>Connecting the right people<br />with the right spaces.</h2>
          <p>Your space. Your choice.</p>
        </div>}
      </div>
    </main>;
  }
  return <main className={`auth-page ${variant}-page ${variant}-split-layout`} data-auth-path={`/${variant}`}>
    <div className="login-image-panel" data-asset-slot="login-background-image">
      <p className="login-image-welcome">
        {variant === 'login'
          ? <>Hey, good to have you back.<br />Pick up right where you left off.</>
          : <>Your next chapter starts with<br />the right roommate.</>}
      </p>
    </div>
    <div className="login-form-panel">{card}</div>
  </main>;
}
