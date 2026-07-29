import Logo from "./Logo";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-anti-flash-white flex items-center justify-center px-4">
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-caribbean-green/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-pistachio/40 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-[0_1px_2px_rgba(2,27,26,0.04),0_12px_32px_-12px_rgba(2,27,26,0.12)] border border-pistachio/50">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-rich-black tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-stone">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
