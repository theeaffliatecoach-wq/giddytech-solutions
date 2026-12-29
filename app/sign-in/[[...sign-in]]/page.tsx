import { SignIn } from "@clerk/nextjs";
import "../sign-in.css";

export default function SignInPage() {
  return (
    <main className="auth-page">
      <a className="auth-brand" href="/">GiddyTech <span>Solutions</span></a>
      <section className="auth-panel">
        <p className="auth-eyebrow">PRIVATE ADMINISTRATION</p>
        <h1>Dashboard sign in</h1>
        <p>Sign in with the authorised administrator account to manage clients and quotations.</p>
        <SignIn fallbackRedirectUrl="/dashboard" />
      </section>
    </main>
  );
}
