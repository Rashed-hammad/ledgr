export default function Logo({ size = "md" }) {
  const dims = size === "sm" ? "h-7 w-7" : "h-9 w-9";
  const text = size === "sm" ? "text-base" : "text-lg";

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${dims} rounded-lg bg-caribbean-green flex items-center justify-center shrink-0`}
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-[55%] w-[55%]">
          <path
            d="M4 18V10M10 18V6M16 18V13M22 18V9"
            stroke="#021B1A"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className={`${text} font-bold text-rich-black tracking-tight`}>Ledgr</span>
    </div>
  );
}
