import { useState } from 'react';

const COLORS = ['bg-white', 'bg-red-100', 'bg-yellow-100', 'bg-green-100', 'bg-blue-100', 'bg-purple-100'];

export default function NoteForm({ onSave }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState('bg-white');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!title.trim() && !content.trim()) {
      setError('Note cannot be empty');
      return;
    }

    try {
      // onSave is now the async createNote function from Context
      await onSave({ 
        title: title.trim(), 
        content: content.trim(), 
        color,
        tags: [], // Added to match the db.json schema requirements
        isPinned: false
      });
      
      // Reset form fields after successful save
      setTitle('');
      setContent('');
      setColor('bg-white');
      setError('');
    } catch (err) {
      setError('An error occurred while saving.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`max-w-xl mx-auto p-4 rounded-xl shadow-md border border-gray-200 transition-colors duration-300 ${color}`}>
      {error && <div className="mb-3 text-sm text-red-700 bg-red-50 p-2 rounded border border-red-200">{error}</div>}
      
      <input
        type="text"
        placeholder="Title"
        value={title}
        maxLength={100}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full font-bold text-lg bg-transparent outline-none mb-2 placeholder-gray-500"
      />
      
      <textarea
        placeholder="Take a note..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="w-full resize-none bg-transparent outline-none mb-4 placeholder-gray-500 min-h-[80px]"
        required
      />

      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          {COLORS.map(c => (
             <button
               key={c}
               type="button"
               onClick={() => setColor(c)}
               className={`w-6 h-6 rounded-full border border-gray-300 ${c} ${color === c ? 'ring-2 ring-gray-600' : ''}`}
               aria-label={`Select color ${c}`}
             />
          ))}
        </div>
        <button type="submit" className="px-4 py-2 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-700 text-sm transition-colors">
          Add Note
        </button>
      </div>
    </form>
  );
}