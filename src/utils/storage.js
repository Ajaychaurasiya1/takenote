import { v4 as uuidv4 } from "uuid";

const STORAGE_KEY = "pocket-notes";

function load() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : { groups: [] };
}

function save(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getGroups() {
  return load().groups;
}

export function addGroup(name, color) {
  const data = load();
  const newGroup = { id: uuidv4(), name, color, notes: [] };
  data.groups.push(newGroup);
  save(data);
  return newGroup;
}

export function updateGroup(groupId, { name, color }) {
  const data = load();
  const group = data.groups.find((g) => g.id === groupId);
  if (!group) return null;
  if (name !== undefined) group.name = name;
  if (color !== undefined) group.color = color;
  save(data);
  return group;
}

export function deleteGroup(groupId) {
  const data = load();
  data.groups = data.groups.filter((g) => g.id !== groupId);
  save(data);
}

export function getNotes(groupId) {
  const data = load();
  const group = data.groups.find((g) => g.id === groupId);
  return group ? group.notes : [];
}

export function addNote(groupId, content) {
  const data = load();
  const group = data.groups.find((g) => g.id === groupId);
  if (!group) return;
  const now = new Date().toISOString();
  const note = {
    id: uuidv4(),
    content,
    createdAt: now,
    updatedAt: now,
  };
  group.notes.push(note);
  save(data);
  return note;
}

export function updateNote(groupId, noteId, content) {
  const data = load();
  const group = data.groups.find((g) => g.id === groupId);
  if (!group) return null;
  const note = group.notes.find((n) => n.id === noteId);
  if (!note) return null;
  note.content = content;
  note.updatedAt = new Date().toISOString();
  save(data);
  return note;
}

export function deleteNote(groupId, noteId) {
  const data = load();
  const group = data.groups.find((g) => g.id === groupId);
  if (!group) return;
  group.notes = group.notes.filter((n) => n.id !== noteId);
  save(data);
}

export function getGroupPreview(group) {
  if (!group.notes || group.notes.length === 0) {
    return { count: 0, preview: "No notes yet" };
  }
  const sorted = [...group.notes].sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  );
  const latest = sorted[0].content.replace(/\s+/g, " ").trim();
  return {
    count: group.notes.length,
    preview: latest.length > 45 ? `${latest.slice(0, 45)}…` : latest,
  };
}
