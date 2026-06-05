import React, { useEffect, useRef, useState } from "react";
import { addGroup, getGroups, updateGroup } from "../../utils/storage";
import "./NewGroupPopUp.css";

export const GROUP_COLORS = [
  "#d17bff",
  "#f18fb0",
  "#f16d6d",
  "#58c9b9",
  "#ffa559",
  "#2f27ce",
  "#00bcd4",
];

const NewGroupPopUp = ({ closePopup, onCreate, onUpdate, editingGroup }) => {
  const isEdit = Boolean(editingGroup);
  const [groupName, setGroupName] = useState(editingGroup?.name || "");
  const [selectedColor, setSelectedColor] = useState(editingGroup?.color || "");
  const popupRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        closePopup();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [closePopup]);

  const handleSubmit = () => {
    if (groupName.trim().length < 2) {
      alert("Group name must be at least 2 characters");
      return;
    }

    const existing = getGroups();
    const duplicate = existing.find(
      (g) =>
        g.name.toLowerCase() === groupName.trim().toLowerCase() &&
        g.id !== editingGroup?.id
    );
    if (duplicate) {
      alert("Group already exists!");
      return;
    }

    if (isEdit) {
      const updated = updateGroup(editingGroup.id, {
        name: groupName.trim(),
        color: selectedColor,
      });
      if (onUpdate && updated) onUpdate(updated);
    } else {
      const newGroup = addGroup(groupName.trim(), selectedColor);
      if (onCreate) onCreate(newGroup);
    }
    closePopup();
  };

  return (
    <div className="popup-overlay">
      <div className="popup" ref={popupRef}>
        <h3 className="popup-title">
          {isEdit ? "Edit Group" : "Create New Group"}
        </h3>
        <div className="form-group">
          <label className="label">Group Name</label>
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Enter group name"
            className="popup-input"
          />
        </div>
        <div className="form-group">
          <label className="label">Choose Color</label>
          <div className="color-list">
            {GROUP_COLORS.map((c) => (
              <div
                key={c}
                className={`colorCircle ${selectedColor === c ? "selected" : ""}`}
                style={{ background: c }}
                onClick={() => setSelectedColor(c)}
              />
            ))}
          </div>
        </div>
        <div className="popup-actions">
          <button className="createBtn" onClick={handleSubmit}>
            {isEdit ? "Save" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewGroupPopUp;
