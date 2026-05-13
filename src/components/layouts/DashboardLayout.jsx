import { Menu, X, LogOut } from "lucide-react";
import { useRef, useState } from "react";

const DashboardLayout = ({
  user,
  menuItems,
  activeMenu,
  setActiveMenu,
  onLogout,
  children,
  title,
  subtitle,
  avatarUploadEnabled = false,
  avatarUploading = false,
  onAvatarFileChange,
  avatarUploadError = null,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const avatarInputRef = useRef(null);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed top-0 left-0 w-72 max-w-[85vw] h-screen max-h-dvh overflow-y-auto bg-gradient-to-b from-blue-600 to-blue-700 text-white z-50
        transform transition-transform duration-300
        ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:h-auto lg:max-h-none lg:max-w-none
      `}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-blue-500 flex justify-between items-start gap-2 min-w-0">
          <h1 className="min-w-0 flex-1 pr-2 text-sm sm:text-base lg:text-lg font-bold text-white leading-snug break-D [overflow-wrap:anywhere]">
            {user?.organizationName || "Dashboard"}
          </h1>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden shrink-0 p-1 rounded-md hover:bg-white/10 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Menu */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveMenu(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${
                  isActive ? "bg-white/20 shadow-lg" : "hover:bg-white/10"
                }`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-blue-500">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="bg-white shadow-sm px-4 sm:px-6 py-3 sm:py-4 sticky top-0 z-30 flex justify-between items-center gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg hover:bg-gray-100 min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>

            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold capitalize truncate">
                {title}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 truncate hidden sm:block">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="text-right hidden sm:block min-w-0 max-w-[140px] md:max-w-[200px]">
              <p className="font-semibold text-sm truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>

            {avatarUploadEnabled && (
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={avatarUploading}
                onChange={(e) => {
                  onAvatarFileChange?.(e);
                  e.target.value = "";
                }}
              />
            )}

            {avatarUploadEnabled ? (
              <button
                type="button"
                disabled={avatarUploading}
                onClick={() => avatarInputRef.current?.click()}
                className="shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-50"
                title="Change profile photo"
                aria-label="Change profile photo"
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt=""
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm sm:text-base">
                    {user?.name?.[0] || "U"}
                  </div>
                )}
              </button>
            ) : user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt=""
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border-2 border-gray-200 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm sm:text-base shrink-0">
                {user?.name?.[0] || "U"}
              </div>
            )}
          </div>
        </header>

        {avatarUploadError ? (
          <p
            className="px-4 sm:px-6 py-2 text-sm text-red-700 bg-red-50 border-b border-red-100"
            role="alert"
          >
            {avatarUploadError}
          </p>
        ) : null}

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto min-h-0 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;