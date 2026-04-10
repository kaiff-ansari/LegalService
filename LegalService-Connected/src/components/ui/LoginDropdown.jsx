import { useState } from "react";
import { LOGIN_ROLES } from "../../data/constants";

export default function LoginDropdown({ onOpen }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button className="flex flex-col items-center cursor-pointer px-3 py-1.5 rounded-lg hover:bg-black/5 transition-colors">
        <span className="text-2xl leading-none">👤</span>
        <span className="text-xs font-semibold uppercase tracking-wide">Login</span>
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-1 min-w-[180px] bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50">
          {LOGIN_ROLES.map((role) => (
            <button
              key={role}
              onClick={() => { onOpen(role); setOpen(false); }}
              className="w-full text-left block px-4 py-2.5 text-sm text-[#0B1C2D] hover:bg-amber-50 hover:text-[#C9A24D] transition-colors"
            >
              {role}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
