import { Suspense, type ReactNode } from "react";
import { VerifyAdmin } from "@/lib/AdminSession";

/** Renders its content only after the backend confirms the visitor is an admin. Wrap every admin page in it. */
export function AdminOnly({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <p role="status" className="text-sm text-muted-foreground">
          Checking your session...
        </p>
      }
    >
      <VerifiedContent>{children}</VerifiedContent>
    </Suspense>
  );
}

async function VerifiedContent({ children }: { children: ReactNode }) {
  await VerifyAdmin();
  return children;
}
