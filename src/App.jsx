import { useState, useEffect, useRef } from 'react';
import { useNotes } from './hooks/useNotes';
import NoteForm from './components/NoteForm';
import NoteCard from './components/NoteCard';
import EditModal from './components/EditModal';

export default function App() {
  const { notes, addNote, updateNote, deleteNote, deleteMultiple } = useNotes();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [selectedNotes, setSelectedNotes] = useState([]);
  
  const searchInputRef = useRef(null);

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

  const handleBulkDelete = () => {
    deleteMultiple(selectedNotes);
    setSelectedNotes([]);
  };

  // Filter Logic
  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          note.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesArchiveStatus = note.isArchived === showArchived;
    return matchesSearch && matchesArchiveStatus;
  });

  const pinnedNotes = filteredNotes.filter(n => n.isPinned);
  const otherNotes = filteredNotes.filter(n => !n.isPinned);

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      {/* Header & Search */}
      <header className="max-w-6xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-800">Keep Clone</h1>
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
            placeholder="Search (Ctrl + K)..." 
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

      {/* Note Creation (Hide if looking at archives) */}
      {!showArchived && (
        <div className="mb-12">
          <NoteForm onSave={addNote} />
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
      {filteredNotes.length === 0 ? (
        <div className="text-center text-gray-400 mt-20 text-lg">
          {searchQuery ? "No matching notes found." : "Notes you add appear here."}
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