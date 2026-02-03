export default function NoteBox({
  title,
  content,
  setTitle,
  setContent,
  addNote,
  liveTyping
}) {
  return (
    <div className="note-box">
      <input
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <textarea
        placeholder="Take a note..."
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          liveTyping(e.target.value);
        }}
      />

      <button onClick={addNote}>Add</button>
    </div>
  );
}
