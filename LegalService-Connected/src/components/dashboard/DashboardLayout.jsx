import DashboardHeader from "./DashboardHeader";
import Sidebar from "./Sidebar";

export default function DashboardLayout({
  badge,
  notificationCount,
  userName,
  userRole,
  userImg,
  searchPlaceholder,
  onProfileClick,
  onSearch,        // ← pass through to header

  menuGroups,
  activePath,
  onNavigate,
  onLogout,

  children,
}) {
  return (
    <div className="bg-[#f1f5f9] min-h-screen font-sans">
      <DashboardHeader
        badge={badge}
        notificationCount={notificationCount}
        userName={userName}
        userRole={userRole}
        userImg={userImg}
        searchPlaceholder={searchPlaceholder}
        onProfileClick={onProfileClick}
        onSearch={onSearch}
      />

      <div className="flex">
        <Sidebar
          menuGroups={menuGroups}
          activePath={activePath}
          onNavigate={onNavigate}
          onLogout={onLogout}
        />

        <main className="flex-1 ml-0 lg:ml-[260px] mt-[70px] p-6 min-h-[calc(100vh-70px)] overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
