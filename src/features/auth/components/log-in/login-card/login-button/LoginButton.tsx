import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
export default function LoginButton() {
  return (
    <Button
      type="submit"
      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#123C38] to-[#0D9488] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-teal-900/15 transition hover:from-[#0F766E] hover:to-[#0D9488]"
    >
      Sign in to Admin Console
      <ArrowRight className="h-4 w-4" />
    </Button>
  );
}
