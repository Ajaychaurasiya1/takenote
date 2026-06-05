import React, { useMemo, useState } from "react";
import { FiEdit2, FiMoon, FiMoreVertical, FiSearch, FiSun, FiTrash2 } from "react-icons/fi";
import { useTheme } from "../../context/ThemeContext";
import { getGroupPreview } from "../../utils/storage";
import "./Sidebar.css";

const Sidebar = ({
  groups = [],
  selectedGroupId,
  onSelectGroup,
  onAddGroup,
  onEditGroup,
  onDeleteGroup,
}) => {
  const { isDark, toggleTheme } = useTheme();
  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return groups;

    return groups.filter((g) => {
      const nameMatch = g.name.toLowerCase().includes(query);
      const noteMatch = g.notes?.some((n) =>
        n.content.toLowerCase().includes(query)
      );
      return nameMatch || noteMatch;
    });
  }, [groups, search]);

  const handleMenuToggle = (e, groupId) => {
    e.stopPropagation();
    setOpenMenuId((prev) => (prev === groupId ? null : groupId));
  };

  const handleEdit = (e, group) => {
    e.stopPropagation();
    setOpenMenuId(null);
    onEditGroup(group);
  };

  const handleDelete = (e, group) => {
    e.stopPropagation();
    setOpenMenuId(null);
    const confirmed = window.confirm(
      `Delete "${group.name}" and all its notes? This cannot be undone.`
    );
    if (confirmed) onDeleteGroup(group.id);
  };

  return (
    <div className="sidebar animate-slide-left" onClick={() => setOpenMenuId(null)}>
      <div className="sidebar-header">
        <span>Pocket Notes</span>
        <button
          className="theme-toggle"
          onClick={(e) => {
            e.stopPropagation();
            toggleTheme();
          }}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? <FiSun /> : <FiMoon />}
        </button>
      </div>

      {groups.length > 0 && (
        <div className="sidebar-search">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search groups or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      <div className="group-list">
        {groups.length === 0 && (
          <p className="empty-groups">
            No groups yet. Tap <span className="inline-plus">+</span> to create
            one.
          </p>
        )}

        {groups.length > 0 && filteredGroups.length === 0 && (
          <p className="empty-groups">No groups match your search.</p>
        )}

        {filteredGroups.map((g, index) => {
          const { count, preview } = getGroupPreview(g);
          const stagger = Math.min(index + 1, 6);
          return (
            <div
              key={g.id}
              className={`group-item animate-fade-in-up stagger-${stagger} ${selectedGroupId === g.id ? "active" : ""}`}
              onClick={() => onSelectGroup(g)}
            >
              <div
                className="avatar"
                style={{ background: g.color || "red" }}
              >
                {g.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2)}
              </div>

              <div className="group-info">
                <div className="group-info-top">
                  <span className="group-name">{g.name}</span>
                  <span className="note-count">
                    {count} {count === 1 ? "note" : "notes"}
                  </span>
                </div>
                <span className="group-preview">{preview}</span>
              </div>

              <div className="group-menu">
                <button
                  className="menu-btn"
                  onClick={(e) => handleMenuToggle(e, g.id)}
                  aria-label="Group options"
                >
                  <FiMoreVertical />
                </button>
                {openMenuId === g.id && (
                  <div className="menu-dropdown">
                    <button onClick={(e) => handleEdit(e, g)}>
                      <FiEdit2 /> Edit
                    </button>
                    <button
                      className="menu-delete"
                      onClick={(e) => handleDelete(e, g)}
                    >
                      <FiTrash2 /> Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <button onClick={onAddGroup} className="addButton" aria-label="Add group">
        +
      </button>
    </div>
  );
};

export default Sidebar;
