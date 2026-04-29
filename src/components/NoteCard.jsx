export default function NoteCard({ note, onUpdate, onDelete, onEdit, isSelected, onToggleSelect }) {
  
  const togglePin = (e) => { 
    e.stopPropagation(); 
    onUpdate(note.id, { isPinned: !note.isPinned }); 
  };
  
  const toggleArchive = (e) => { 
    e.stopPropagation(); 
    // Updated to "archived" instead of "isArchived" to match db.json schema
    onUpdate(note.id, { archived: !note.archived }); 
  };
  
  const handleDelete = (e) => { 
    e.stopPropagation(); 
    onDelete(note.id); 
  };

  return (
    <div 
      onClick={() => onEdit(note)}
      className={`p-4 rounded-xl shadow-sm border ${isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'} flex flex-col group cursor-pointer hover:shadow-md transition-all ${note.color}`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <input 
            type="checkbox" 
            checked={isSelected}
            onChange={(e) => { e.stopPropagation(); onToggleSelect(note.id); }}
            onClick={(e) => e.stopPropagation()}
            className="w-4 h-4 cursor-pointer opacity-0 group-hover:opacity-100 checked:opacity-100 transition-opacity"
          />
          <h3 className="font-bold text-gray-800 truncate">{note.title || "Untitled Note"}</h3>
        </div>
        <button onClick={togglePin} className="text-gray-500 hover:text-gray-900" title={note.isPinned ? "Unpin" : "Pin"}>
          {note.isPinned ? '📌' : '📍'}
        </button>
      </div>
      
      <p className="text-gray-700 whitespace-pre-wrap flex-grow text-sm mb-4 line-clamp-6">
        {note.content}
      </p>
      
      <div className="flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={toggleArchive} className="text-xs font-medium text-gray-700 hover:text-gray-900 bg-black/5 px-2 py-1 rounded">
          {/* Also updated text toggle to use "archived" */}
          {note.archived ? 'Unarchive' : 'Archive'}
        </button>
        <button onClick={handleDelete} className="text-xs font-medium text-red-600 hover:text-red-800 bg-red-50 px-2 py-1 rounded">
          Delete
        </button>
      </div>
    </div>
  );
}