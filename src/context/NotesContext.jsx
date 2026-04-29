import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const NotesContext = createContext();
const API_URL = 'http://localhost:5000/notes';

export function NotesProvider({ children }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 1. Fetch all notes
  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(API_URL);
      setNotes(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
      toast.error("Failed to fetch notes");
    } finally {
      setLoading(false);
    }
  }, []);

  // Run fetch on initial load
  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // 2. Create Note
  const createNote = async (noteData) => {
    setLoading(true);
    try {
      const newNote = {
        ...noteData,
        id: Date.now().toString(),
        archived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const response = await axios.post(API_URL, newNote);
      setNotes(prev => [...prev, response.data]);
      toast.success("Note created successfully!");
    } catch (err) {
      toast.error("Failed to create note");
    } finally {
      setLoading(false);
    }
  };

  // 3. Update Note
  const updateNote = async (id, updates) => {
    setLoading(true);
    try {
      const response = await axios.patch(`${API_URL}/${id}`, {
        ...updates,
        updatedAt: new Date().toISOString()
      });
      setNotes(prev => prev.map(note => note.id === id ? response.data : note));
      toast.success("Note updated!");
    } catch (err) {
      toast.error("Failed to update note");
    } finally {
      setLoading(false);
    }
  };

  // 4. Delete Note
  const deleteNote = async (id) => {
    setLoading(true);
    try {
      await axios.delete(`${API_URL}/${id}`);
      setNotes(prev => prev.filter(note => note.id !== id));
      toast.success("Note deleted!");
    } catch (err) {
      toast.error("Failed to delete note");
    } finally {
      setLoading(false);
    }
  };

  // 5. Toggle Archive
  const toggleArchive = async (id) => {
    const note = notes.find(n => n.id === id);
    if (!note) return;
    
    setLoading(true);
    try {
      const response = await axios.patch(`${API_URL}/${id}`, {
        archived: !note.archived,
        updatedAt: new Date().toISOString()
      });
      setNotes(prev => prev.map(n => n.id === id ? response.data : n));
      toast.info(response.data.archived ? "Note archived" : "Note unarchived");
    } catch (err) {
      toast.error("Failed to update archive status");
    } finally {
      setLoading(false);
    }
  };

  // 6. Search Notes
  const searchNotes = async (query) => {
    if (!query.trim()) return fetchNotes();
    
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}?q=${query}`);
      setNotes(response.data);
    } catch (err) {
      toast.error("Search failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <NotesContext.Provider value={{
      notes, loading, error, createNote, updateNote, deleteNote, toggleArchive, searchNotes, fetchNotes
    }}>
      {children}
    </NotesContext.Provider>
  );
}

// Custom hook for easy access
export const useNotesContext = () => useContext(NotesContext);