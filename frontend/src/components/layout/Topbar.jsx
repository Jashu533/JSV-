import React from "react";
import { Menu, Bell, ChevronDown } from "lucide-react";

export default function Topbar() {
  return (
    <header className="topbar">
      <button className="menu-button" aria-label="Open navigation">
        <Menu size={24} />
      </button>
      <div className="admin-area">
        <button className="bell-button" aria-label="Notifications">
          <Bell size={22} />
          <span>3</span>
        </button>
        <div className="avatar">AU</div>
        <div className="admin-copy">
          <strong>Admin User</strong>
          <span>Administrator</span>
        </div>
        <ChevronDown size={17} />
      </div>
    </header>
  );
}