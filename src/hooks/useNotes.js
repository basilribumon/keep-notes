import { useState, useEffect } from 'react';

export const useNotes = () => {
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('keep-notes-data');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('keep-notes-data', JSON.stringify(notes));
  }, [notes]);

  const addNote = (newNote) => {
    if (!newNote.content || newNote.content.trim().length === 0) {
      return { success: false, error: "Content cannot be empty." };
    }
    if (newNote.title && newNote.title.length > 100) {
      return { success: false, error: "Title must be under 100 characters." };
    }
    const isDuplicate = notes.some(
      note => note.title === newNote.title && note.content === newNote.content
    );
    if (isDuplicate) {
      return { success: false, error: "A note with this exact title and content already exists." };
    }

    const note = {
      ...newNote,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPinned: false,
      isArchived: false,
    };
    
    setNotes(prev => [note, ...prev]);
    return { success: true };
  };

  const updateNote = (id, updatedFields) => {
    setNotes(prev => prev.map(note => 
      note.id === id ? { ...note, ...updatedFields, updatedAt: new Date().toISOString() } : note
    ));
  };

  const deleteNote = (id) => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      setNotes(prev => prev.filter(note => note.id !== id));
    }
  };

  const deleteMultiple = (ids) => {
    if (window.confirm(`Are you sure you want to delete ${ids.length} notes?`)) {
      setNotes(prev => prev.filter(note => !ids.includes(note.id)));
    }
  };

  return { notes, addNote, updateNote, deleteNote, deleteMultiple };
};