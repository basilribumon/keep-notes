import { useState, useEffect } from 'react';

const COLORS = ['bg-white', 'bg-red-100', 'bg-yellow-100', 'bg-green-100', 'bg-blue-100', 'bg-purple-100'];

export default function EditModal({ note, onClose, onSave }) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [color, setColor] = useState(note?.color || 'bg-white');

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setColor(note.color);
    }
  }, [note]);

  if (!note) return null;

  const handleSave = () => {
    onSave(note.id, { title, content, color });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className={`w-full max-w-xl p-6 rounded-2xl shadow-xl transition-colors ${color}`}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full font-bold text-xl bg-transparent outline-none mb-4"
          placeholder="Title"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full min-h-[150px] resize-none bg-transparent outline-none mb-6"
          placeholder="Note content..."
        />
        
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {COLORS.map(c => (
               <button
                 key={c}
                 onClick={() => setColor(c)}
                 className={`w-6 h-6 rounded-full border border-gray-300 ${c} ${color === c ? 'ring-2 ring-gray-600' : ''}`}
               />
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-black/5 rounded-lg font-medium">
              Cancel
            </button>
            <button onClick={handleSave} className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 font-medium">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}