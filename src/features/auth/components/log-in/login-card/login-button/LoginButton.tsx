import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LoginButtonProps {
  isSubmitting?: boolean;
}

export default function LoginButton({
  isSubmitting = false,
}: LoginButtonProps) {
  return (
    <Button
      type="submit"
      disabled={isSubmitting}
      className="flex h-auto w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#123C38] to-[#0D9488] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-teal-900/15 transition hover:from-[#0F766E] hover:to-[#0D9488] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {isSubmitting ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Signing in...
        </>
      ) : (
        <>
          Sign in
          <ArrowRight className="h-4 w-4" />
        </>
      )}
    </Button>
  );
}
