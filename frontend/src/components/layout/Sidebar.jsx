import React from "react";
import { GraduationCap } from "lucide-react";
import { navGroups } from "../../constants/data";

export default function Sidebar({ activeNav, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <GraduationCap size={38} />
        <div>
          <strong>JEEVANA SAI VIDYALAYA</strong>
          <span>School Fee Management</span>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navGroups.map((group) => (
          <div className="nav-group" key={group.label}>
            <p>{group.label}</p>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  className={activeNav === item.label ? "active" : ""}
                  onClick={() => onNavigate(item.label)}
                >
                  <Icon size={20} />
                  {item.label}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="quote-box">
        <GraduationCap size={24} style={{ flexShrink: 0 }} />
        <span>Education is the key to success</span>
      </div>
    </aside>
  );
}