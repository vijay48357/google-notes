export default function NoteCard({ note, editNote, deleteNote }) {
  return (
    <div className="note-card">
      <h4>{note.title}</h4>
      <p>{note.content}</p>

      <div className="note-actions">
        <button onClick={() => editNote(note)}>Edit</button>
        <button onClick={() => deleteNote(note._id)}>Delete</button>
      </div>
    </div>
  );
}
