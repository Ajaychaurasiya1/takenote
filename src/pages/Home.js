import React, { useCallback, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar/Sidebar.js";
import NewGroupPopUp from "../components/NewGroupPopUp/NewGroupPopUp.js";
import Notes from "../components/Notes/Notes.js";
import { deleteGroup, getGroups } from "../utils/storage";
import { toast } from "react-toastify";
import "./Home.css";

function Home() {
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);

  const refreshGroups = useCallback(() => {
    setGroups(getGroups());
  }, []);

  useEffect(() => {
    refreshGroups();
  }, [refreshGroups]);

  const handleCreateGroup = (newGroup) => {
    refreshGroups();
    setSelectedGroup(newGroup);
    toast.success(`Group "${newGroup.name}" created`);
  };

  const handleUpdateGroup = (updatedGroup) => {
    refreshGroups();
    if (selectedGroup?.id === updatedGroup.id) {
      setSelectedGroup(updatedGroup);
    }
    toast.success(`Group "${updatedGroup.name}" updated`);
  };

  const handleDeleteGroup = (groupId) => {
    const group = groups.find((g) => g.id === groupId);
    deleteGroup(groupId);
    refreshGroups();
    if (selectedGroup?.id === groupId) {
      setSelectedGroup(null);
    }
    toast.info(`Group "${group?.name}" deleted`);
  };

  const handleEditGroup = (group) => {
    setEditingGroup(group);
    setShowPopup(true);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setEditingGroup(null);
  };

  const handleBack = () => {
    setSelectedGroup(null);
  };

  const hasGroups = groups.length > 0;

  return (
    <div className="container">
      <div className={`sidebar-wrapper ${selectedGroup ? "hide-mobile" : ""}`}>
        <Sidebar
          groups={groups}
          selectedGroupId={selectedGroup?.id}
          onSelectGroup={setSelectedGroup}
          onAddGroup={() => setShowPopup(true)}
          onEditGroup={handleEditGroup}
          onDeleteGroup={handleDeleteGroup}
        />
      </div>

      <div className={`notesArea ${!selectedGroup ? "hide-mobile" : ""}`}>
        {selectedGroup ? (
          <Notes
            key={selectedGroup.id}
            group={selectedGroup}
            onBack={handleBack}
            onNotesChange={refreshGroups}
          />
        ) : (
          <div className="welcome animate-fade-in">
            <div className="welcome-hero animate-fade-in-up">
              <div className="welcome-icon animate-float" aria-hidden="true">
                <span className="welcome-icon-note">📝</span>
              </div>
              <h1>Pocket Notes</h1>
              <p className="welcome-tagline">
                Capture ideas, organize them by group, and access everything
                right from your browser.
              </p>
            </div>

            {!hasGroups ? (
              <div className="welcome-content animate-scale-in stagger-2">
                <h2>Get started in three steps</h2>
                <ol className="welcome-steps">
                  <li>
                    <span className="step-number">1</span>
                    <div>
                      <strong>Create a group</strong>
                      <p>
                        Tap the <span className="inline-plus">+</span> button
                        in the sidebar to add your first group.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span className="step-number">2</span>
                    <div>
                      <strong>Name it and pick a color</strong>
                      <p>
                        Give your group a name — like Work, Personal, or
                        Ideas — and choose a color to identify it quickly.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span className="step-number">3</span>
                    <div>
                      <strong>Start writing notes</strong>
                      <p>
                        Select your group, type a note, and press Enter to
                        save. Each note is timestamped automatically.
                      </p>
                    </div>
                  </li>
                </ol>
                <button
                  className="welcome-cta"
                  onClick={() => setShowPopup(true)}
                >
                  Create your first group
                </button>
              </div>
            ) : (
              <div className="welcome-content animate-scale-in stagger-2">
                <h2>Select a group to continue</h2>
                <p className="welcome-hint">
                  You have <strong>{groups.length}</strong>{" "}
                  {groups.length === 1 ? "group" : "groups"}. Pick one from the
                  sidebar to view and add notes.
                </p>
                <ul className="welcome-tips">
                  <li>Notes are saved automatically in your browser</li>
                  <li>Press Enter to save a note, Shift+Enter for a new line</li>
                  <li>Edit, copy, or delete notes using the action buttons</li>
                  <li>Search groups and notes from the sidebar and notes view</li>
                  <li>Use the back arrow on mobile to return to your groups</li>
                </ul>
              </div>
            )}

            <small className="welcome-footer">
              Saved locally on this device — no account required
            </small>
          </div>
        )}
      </div>

      {showPopup && (
        <NewGroupPopUp
          closePopup={handleClosePopup}
          onCreate={handleCreateGroup}
          onUpdate={handleUpdateGroup}
          editingGroup={editingGroup}
        />
      )}
    </div>
  );
}

export default Home;
