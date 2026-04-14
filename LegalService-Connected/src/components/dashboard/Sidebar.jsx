export default function Sidebar({ menuGroups, activePath, onNavigate, onLogout }) {
  return (
    <aside
      id="sidebar"
      className="fixed top-[70px] left-0 bottom-0 w-[260px] bg-[#0f172a] flex flex-col z-[900] border-r border-[#1e293b]
                 -translate-x-full lg:translate-x-0 transition-transform duration-300"
    >
      {/* Menu */}
      <nav className="flex-1 overflow-y-auto pt-4 pb-4">
        {menuGroups.map((group, gi) => (
          <div key={gi}>
            {group.label && (
              <p className="text-[#94a3b8] text-[11px] uppercase tracking-widest font-semibold px-6 pt-4 pb-1">
                {group.label}
              </p>
            )}
            <ul className="list-none">
              {group.items.map((item) => {
                const isActive = activePath === item.path;
                return (
                  <li key={item.path}>
                    <button
                      onClick={() => onNavigate(item.path)}
                      className={`w-full text-left flex items-center gap-3 px-6 py-3 text-sm font-medium transition-all border-l-[3px]
                        ${isActive
                          ? "bg-white/10 text-[#c9a24d] border-[#c9a24d] rounded-tr-xl rounded-br-xl"
                          : "text-[#cbd5e1] border-transparent hover:bg-white/10 hover:text-white"
                        }`}
                    >
                      <span className="text-base w-5 text-center">{item.icon}</span>
                      <span className="flex-1">{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-5 border-t border-white/10 bg-[#0b1120]">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 text-red-400 hover:bg-red-500/10 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors"
        >
          <span>⏻</span> Logout
        </button>
      </div>
    </aside>
  );
}
