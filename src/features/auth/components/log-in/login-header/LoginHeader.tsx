import { Zap } from "lucide-react";

export default function LoginHeader() {
  return (
    <header className="relative z-10 flex items-center">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#123C38] text-white shadow-md shadow-teal-950/15">
          <Zap className="h-5 w-5 text-teal-300" />
        </div>
        <span className="text-xl font-extrabold tracking-tight text-[#123C38]">
          eleconsulit
        </span>
      </div>
    </header>
  );
}
