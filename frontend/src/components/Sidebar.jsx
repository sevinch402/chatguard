import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Dashboard" },
  { to: "/analyze-message", label: "Message Analysis" },
  { to: "/check-link", label: "Link Checker" },
  { to: "/education", label: "Education" },
  { to: "/reports", label: "Reports" },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand-block">
        <h1>ChatGuard Web</h1>
        <p>Cybersecurity Monitoring</p>
      </div>
      <nav className="nav-list">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
