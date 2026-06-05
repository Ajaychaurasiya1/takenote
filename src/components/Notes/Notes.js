import React, { useEffect, useMemo, useState } from "react";
import {
  addNote,
  deleteNote,
  getNotes,
  updateNote,
} from "../../utils/storage";
import { AiOutlineClockCircle } from "react-icons/ai";
import { FiCopy, FiEdit2, FiSearch, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import "./Notes.css";

function Notes({ group, onBack, onNotesChange }) {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  const refreshNotes = () => {
    const updated = getNotes(group.id);
    setNotes(updated);
    if (onNotesChange) onNotesChange();
    return updated;
  };

  useEffect(() => {
    if (group) {
      setNotes(getNotes(group.id));
      setSearch("");
      setEditingId(null);
      setEditText("");
      setText("");
    }
  }, [group]);

  const sortedNotes = useMemo(
    () =>
      [...notes].sort(
        (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
      ),
    [notes]
  );

  const filteredNotes = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return sortedNotes;
    return sortedNotes.filter((n) =>
      n.content.toLowerCase().includes(query)
    );
  }, [sortedNotes, search]);

  const handleAdd = () => {
    if (!text.trim() || !group) return;
    addNote(group.id, text.trim());
    setText("");
    refreshNotes();
    toast.success("Note added");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAdd();
    }
  };

  const handleStartEdit = (note) => {
    setEditingId(note.id);
    setEditText(note.content);
  };

  const handleSaveEdit = () => {
    if (!editText.trim()) return;
    updateNote(group.id, editingId, editText.trim());
    setEditingId(null);
    setEditText("");
    refreshNotes();
    toast.success("Note updated");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const handleDelete = (noteId) => {
    const confirmed = window.confirm("Delete this note?");
    if (!confirmed) return;
    deleteNote(group.id, noteId);
    if (editingId === noteId) handleCancelEdit();
    refreshNotes();
    toast.info("Note deleted");
  };

  const handleCopy = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Could not copy note");
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const day = d.getDate();
    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const month = monthNames[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    let hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${ampm}`;
  };

  return (
    <div className="notes animate-slide-right">
      <div className="notes-header animate-fade-in-down">
        <button className="back-btn" onClick={onBack} aria-label="Back">
          ←
        </button>
        <div
          className="group-avatar"
          style={{ background: group.color || "#0056b3" }}
        >
          {group.name
            .split(" ")
            .map((w) => w[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)}
        </div>
        <span className="notes-header-title">{group.name}</span>
      </div>

      {notes.length > 0 && (
        <div className="notes-search">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search notes in this group..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      <div className="notes-list">
        {notes.length === 0 && (
          <div className="notes-empty">
            <p>No notes in this group yet.</p>
            <small>Type below and press Enter to add your first note.</small>
          </div>
        )}

        {notes.length > 0 && filteredNotes.length === 0 && (
          <div className="notes-empty">
            <p>No notes match your search.</p>
          </div>
        )}

        {filteredNotes.map((n, index) => {
          const stagger = Math.min(index + 1, 6);
          return (
          <div key={n.id} className={`note animate-fade-in-up stagger-${stagger}`}>
            {editingId === n.id ? (
              <div className="note-edit">
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  autoFocus
                />
                <div className="note-edit-actions">
                  <button className="edit-save" onClick={handleSaveEdit}>
                    Save
                  </button>
                  <button className="edit-cancel" onClick={handleCancelEdit}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="note-top">
                  <p className="note-text">{n.content}</p>
                  <div className="note-actions">
                    <button
                      onClick={() => handleCopy(n.content)}
                      title="Copy"
                      aria-label="Copy note"
                    >
                      <FiCopy />
                    </button>
                    <button
                      onClick={() => handleStartEdit(n)}
                      title="Edit"
                      aria-label="Edit note"
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      onClick={() => handleDelete(n.id)}
                      title="Delete"
                      aria-label="Delete note"
                      className="action-delete"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
                <small className="note-time">
                  {formatDate(n.updatedAt)}
                  <AiOutlineClockCircle className="small-clock" />
                  {formatTime(n.updatedAt)}
                  {n.createdAt !== n.updatedAt && (
                    <span className="edited-tag">edited</span>
                  )}
                </small>
              </>
            )}
          </div>
        );
        })}
      </div>

      <div className="note-input">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Enter your text here..."
        />
        <button
          className={text ? "sendActive" : "send"}
          onClick={handleAdd}
          disabled={!text.trim()}
        >
          ➤
        </button>
      </div>
    </div>
  );
}

export default Notes;
