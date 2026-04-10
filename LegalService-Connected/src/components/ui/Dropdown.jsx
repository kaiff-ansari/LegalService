import { useState } from "react";

export default function Dropdown({ label, items }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <span className="cursor-pointer font-medium text-[#0B1C2D] hover:text-[#C9A24D] transition-colors flex items-center gap-1 select-none">
        {label} <span className="text-xs">▾</span>
      </span>

      {open && (
        <div className="absolute top-full right-0 mt-1 min-w-[200px] bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 animate-[fadeSlide_0.15s_ease]">
          {items.map((item) => (
            (typeof item === "object" && typeof item.onClick === "function") ? (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="w-full text-left block px-4 py-2.5 text-sm text-[#0B1C2D] hover:bg-amber-50 hover:text-[#C9A24D] transition-colors whitespace-nowrap"
              >
                {item.label}
              </button>
            ) : (
              <a
                key={typeof item === "string" ? item : item.label}
                href={typeof item === "string" ? "#" : item.href}
                className="block px-4 py-2.5 text-sm text-[#0B1C2D] hover:bg-amber-50 hover:text-[#C9A24D] transition-colors whitespace-nowrap"
              >
                {typeof item === "string" ? item : item.label}
              </a>
            )
          ))}
        </div>
      )}
    </div>
  );
}
