import type { ReactNode } from "react";

const AuthLayout = ({ children }: { children: ReactNode }) => (
  <section className="relative grid min-h-dvh place-items-center p-4">
    <div className="w-full max-w-sm">{children}</div>
  </section>
);

export default AuthLayout;