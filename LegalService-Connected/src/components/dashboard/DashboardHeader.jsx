import { useState } from "react";

export default function DashboardHeader({
  badge,
  notificationCount = 0,
  userName,
  userRole,
  userImg,
  searchPlaceholder = "Search...",
  onProfileClick,
  onSearch, // ← new prop: called with search string as user types
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");

  const toggleSidebar = () => {
    const sidebar = document.getElementById("sidebar");
    if (sidebar) sidebar.classList.toggle("translate-x-0");
    setSidebarOpen(!sidebarOpen);
  };

  const handleSearch = (e) => {
    setSearchVal(e.target.value);
    onSearch?.(e.target.value); // pass value to parent
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-[70px] bg-white border-b border-gray-200 flex items-center justify-between px-6 z-[1000] shadow-sm">

      {/* Left: Logo */}
      <div className="flex items-center gap-4 w-[260px]">
        <button onClick={toggleSidebar} className="lg:hidden text-[#0f172a] text-xl p-1">☰</button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#0f172a] flex items-center justify-center text-[#c9a24d] font-serif font-bold text-sm select-none flex-shrink-0">
            JL
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="font-serif text-[15px] font-bold text-[#0f172a] leading-tight whitespace-nowrap">
              Jagatmitra Legal Services
            </span>
            {badge && (
              <span className="bg-[#0f172a] text-white text-[9px] px-1.5 py-0.5 rounded uppercase tracking-widest w-fit mt-0.5">
                {badge}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Center: Search */}
      <div className="flex-1 max-w-lg mx-auto relative hidden md:block">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
        <input
          type="text"
          value={searchVal}
          onChange={handleSearch}
          placeholder={searchPlaceholder}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-sm focus:outline-none focus:border-[#c9a24d] focus:bg-white focus:ring-2 focus:ring-amber-100 transition-all"
        />
        {searchVal && (
          <button
            onClick={() => { setSearchVal(""); onSearch?.(""); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-lg leading-none"
          >×</button>
        )}
      </div>

      {/* Right: Bell + Profile */}
      <div className="flex items-center gap-5">
        <div className="relative cursor-pointer text-[#0f172a] hover:text-[#c9a24d] transition-colors text-xl">
          🔔
          {notificationCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-[#c9a24d] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
              {notificationCount}
            </span>
          )}
        </div>
        <button
          onClick={onProfileClick}
          className="flex items-center gap-3 border-l border-gray-200 pl-5 cursor-pointer hover:opacity-90 transition-opacity"
        >
          <img
            src={userImg || "https://randomuser.me/api/portraits/men/32.jpg"}
            alt={userName}
            className="w-9 h-9 rounded-full border-2 border-[#c9a24d] object-cover"
          />
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-sm font-semibold text-[#0f172a]">{userName}</span>
            <span className="text-xs text-gray-400">{userRole}</span>
          </div>
        </button>
      </div>
    </header>
  );
}
