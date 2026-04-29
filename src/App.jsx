import { useState, useEffect, useRef } from 'react';
import NoteForm from './components/NoteForm';
import NoteCard from './components/NoteCard';
import EditModal from './components/EditModal';
import { useNotesContext } from './context/NotesContext';
import { ToastContainer } from 'react-toastify';

export default function App() {
  // 1. Destructure from the new Context API
  const { 
    notes, 
    loading, 
    createNote, 
    updateNote, 
    deleteNote, 
    searchNotes 
  } = useNotesContext();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [selectedNotes, setSelectedNotes] = useState([]);
  
  const searchInputRef = useRef(null);

  // 2. Debounced API Search (waits 500ms after user stops typing)
// 2. Debounced API Search (waits 500ms after user stops typing)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      searchNotes(searchQuery);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]); // <--- Removed searchNotes from the brackets
  // Keyboard Shortcuts (Ctrl+K to search)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape' && editingNote) {
        setEditingNote(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingNote]);

  // Bulk Selection Logic
  const toggleSelect = (id) => {
    setSelectedNotes(prev => 
      prev.includes(id) ? prev.filter(noteId => noteId !== id) : [...prev, id]
    );
  };

  // 3. Handle Bulk Delete using Context's deleteNote
  const handleBulkDelete = async () => {
    // Loop through selected notes and delete them via API
    await Promise.all(selectedNotes.map(id => deleteNote(id)));
    setSelectedNotes([]);
  };

  // 4. Filter Logic (Search is handled by API, just filter archive status & pins locally)
  const filteredNotes = notes.filter(note => {
    // Check note.archived to match db.json schema
    const isArchived = note.archived === true || note.isArchived === true;
    return isArchived === showArchived;
  });

  const pinnedNotes = filteredNotes.filter(n => n.isPinned);
  const otherNotes = filteredNotes.filter(n => !n.isPinned);

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      {/* Toast Notifications */}
      <ToastContainer position="bottom-right" autoClose={3000} />

      {/* Header & Search */}
      <header className="max-w-6xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-800">Keep Notes</h1>
          <button 
            onClick={() => { setShowArchived(!showArchived); setSelectedNotes([]); }}
            className={`px-3 py-1 rounded-full text-sm font-medium ${showArchived ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-700'}`}
          >
            {showArchived ? 'Archived View' : 'Active View'}
          </button>
        </div>
        
        <div className="relative w-full md:w-96">
          <input 
            ref={searchInputRef}
            type="text" 
            placeholder="Search API (Ctrl + K)..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-10 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-400 outline-none shadow-sm"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600">
              ✕
            </button>
          )}
        </div>
      </header>

      {/* API Loading Indicator */}
      {loading && (
        <div className="max-w-6xl mx-auto mb-4 text-center text-blue-600 font-medium">
          Loading from JSON Server...
        </div>
      )}

      {/* Note Creation (Hide if looking at archives) */}
      {!showArchived && (
        <div className="mb-12">
          {/* Passed createNote instead of addNote */}
          <NoteForm onSave={createNote} />
        </div>
      )}

      {/* Bulk Operations Toolbar */}
      {selectedNotes.length > 0 && (
        <div className="max-w-6xl mx-auto mb-6 bg-blue-50 border border-blue-200 p-3 rounded-lg flex justify-between items-center shadow-sm">
          <span className="font-medium text-blue-800">{selectedNotes.length} notes selected</span>
          <div className="flex gap-3">
            <button onClick={() => setSelectedNotes([])} className="text-sm text-gray-600 hover:text-gray-900">Cancel</button>
            <button onClick={handleBulkDelete} className="text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">Delete Selected</button>
          </div>
        </div>
      )}

      {/* Note Grids */}
      {filteredNotes.length === 0 && !loading ? (
        <div className="text-center text-gray-400 mt-20 text-lg">
          {searchQuery ? "No matching notes found on server." : "Notes you add appear here."}
        </div>
      ) : (
        <div className="max-w-6xl mx-auto">
          {pinnedNotes.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 ml-2">Pinned</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-max">
                {pinnedNotes.map(note => (
                <NoteCard key={note.id} note={note} onUpdate={updateNote} onDelete={deleteNote} onEdit={setEditingNote} isSelected={selectedNotes.includes(note.id)} onToggleSelect={toggleSelect} />
                ))}
              </div>
            </div>
          )}

          {otherNotes.length > 0 && (
            <div>
              {pinnedNotes.length > 0 && <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 ml-2">Others</h2>}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-max">
                {otherNotes.map(note => (
                  <NoteCard key={note.id} note={note} onUpdate={updateNote} onDelete={deleteNote} onEdit={setEditingNote} isSelected={selectedNotes.includes(note.id)} onToggleSelect={toggleSelect} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Global Edit Modal */}
      <EditModal 
        note={editingNote} 
        onClose={() => setEditingNote(null)} 
        onSave={updateNote} 
      />
    </div>
  );
}