import { User, Mail, LogOut, Settings, LogOut as LogOutIcon } from 'lucide-react';

interface ProfileDropdownProps {
  userName: string;
  userRole: 'user' | 'seller' | 'admin';
  onSettingClick: () => void;
  onLogoutClick: () => void;
}

export function ProfileDropdown({
  userName,
  userRole,
  onSettingClick,
  onLogoutClick,
}: ProfileDropdownProps) {
  return (
    <div className="relative">
      <button
        className="flex items-center gap-2 rounded-full border border-transparent bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/15 transition-colors"
        aria-label="User profile"
      >
        {userRole === 'user' && <User className="w-4 h-4" />}
        {userRole === 'seller' && (
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.71 1.71L4.61 20.84a.5.5 0 0 0 .78.72l3.5 3.5a.5.5 0 0 0 .78-.72l-3.5-3.5L12 5.67l8.84 8.83a.5.5 0 0 0 .78.72l3.5 3.5a.5.5 0 0 0 .78-.72l-3.5-3.5ZM12 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0-13a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0-1.83a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z" />
          </svg>
        )}
        {userRole === 'admin' && <Settings className="w-4 h-4" />}
        <span className="align-middle">Me</span>
      </button>

      {/* Dropdown Menu */}
      <ul
        role="menu"
        aria-label="User profile menu"
        className`
          absolute right-0 mt-2 w-48 rounded-md bg-popover p-3 shadow-md
          z-50 origin-top-right right-0
        `
      >
        <li>
          <button
            className`
              w-full justify-between rounded-md px-2 py-1.5 text-sm font-medium
              text-foreground hover:bg-popover-hover transition-colors
              data-[disabled]:opacity-50 data-[disabled]:pointer-events-none
            >
              {userRole === 'admin' ? 'Admin Settings' : ''}
            </button>
        </li>
        <li>
          <button
            onClick={onSettingClick}
            className`
              w-full justify-between rounded-md px-2 py-1.5 text-sm font-medium
              text-muted-foreground hover:bg-popover-hover transition-colors
            >
              {userRole === 'admin' ? 'Account Settings' : 'Profile Settings'}
            </button>
          </button>
        </li>
        <li>
          <button
            onClick={onLogoutClick}
            className`
              w-full justify-between rounded-md px-2 py-1.5 text-sm font-medium
              text-destructive hover:bg-destructive/10 transition-colors
            >
              Log Out
            </button>
          </button>
        </li>
      </ul>
    </div>
  );
}