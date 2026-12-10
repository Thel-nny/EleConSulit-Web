import LoginCard from "./login-card/LoginCard";
import LoginHeader from "./login-header/LoginHeader";
export default function LoginPageInterface() {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-[#E6F4F1] via-[#F4F8F7] to-[#D7ECE7] px-8 py-7 font-sans text-slate-900">
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 h-[28rem] w-[28rem] rounded-full bg-emerald-300/25 blur-3xl" />
      <LoginHeader></LoginHeader>
      <div className="relative z-10 mx-auto my-auto w-full max-w-md py-6">
        <LoginCard></LoginCard>
      </div>
    </div>
  );
}
