"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUIStore } from "../store/uiStore";

const menus = [
  { href: "/", label: "Dashboard", shortLabel: "DB" },
  { href: "/invoices", label: "Invoices", shortLabel: "IV" },
  { href: "/customers", label: "Customers", shortLabel: "CU" },
  { href: "/reports", label: "Reports", shortLabel: "RP" }
];

export default function Sidebar() {
  const pathname = usePathname();
  const theme = useUIStore((state) => state.theme);
  const sidebarCollapsed = useUIStore((state) => state.sidebarCollapsed);
  const toggleTheme = useUIStore((state) => state.toggleTheme);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);

  return (
    <aside className={`sidebar ${sidebarCollapsed ? "collapsed" : ""}`}>
      <div className="sidebarBrand">
        <span className="brandMark" aria-hidden="true">BA</span>
        <div className="brandText">
          <strong>{sidebarCollapsed ? "BA" : "BillingApp"}</strong>
          {!sidebarCollapsed && <span>Finance Workspace</span>}
        </div>
      </div>

      <div className="sidebarTop">
        <button type="button" className="uiToggleBtn" onClick={toggleSidebar}>
          {sidebarCollapsed ? "Expand" : "Collapse"}
        </button>
        {!sidebarCollapsed && (
          <button type="button" className="uiToggleBtn" onClick={toggleTheme}>
            {theme === "light" ? "Light" : "Dark"}
          </button>
        )}
      </div>

      {sidebarCollapsed && (
        <button type="button" className="uiToggleBtn" onClick={toggleTheme}>
          {theme === "light" ? "L" : "D"}
        </button>
      )}

      <nav className="menuList" aria-label="Main Navigation">
        {menus.map((menu) => {
          const isActive = pathname === menu.href;

          return (
            <Link
              key={menu.href}
              href={menu.href}
              className={`menuItem ${isActive ? "active" : ""}`}
              title={menu.label}
            >
              {sidebarCollapsed ? menu.shortLabel : menu.label}
            </Link>
          );
        })}
      </nav>

      <div className="sidebarFooter" aria-hidden={sidebarCollapsed}>
        {!sidebarCollapsed && (
          <>
            <p>Realtime billing analytics aktif.</p>
            <span className="liveBadge">Operational</span>
          </>
        )}
      </div>
    </aside>
  );
}