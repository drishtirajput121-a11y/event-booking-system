import { useState } from "react";
import Icon from "./Icons";

/** Avatar button that opens a small account menu with a log out action. */
export default function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const initial = (user.username || "?").charAt(0).toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex size-10 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white ring-1 ring-brand-300/40 transition hover:bg-brand-500"
      >
        {initial}
      </button>

      {open && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div role="menu" className="card absolute right-0 z-50 mt-2 w-64 p-2 shadow-2xl shadow-black/60">
            <div className="px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-white">{user.username}</p>
              <p className="truncate text-xs text-ink-300">{user.email}</p>
              <span className="badge mt-2 bg-brand-500/15 text-brand-300 capitalize">{user.role}</span>
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={onLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-100 transition hover:bg-ink-800"
            >
              <Icon name="logout" className="size-4" />
              Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
