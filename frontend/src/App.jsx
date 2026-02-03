import { useEffect, useRef, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Navbar from "./components/Navbar";
import NoteBox from "./components/NoteBox";
import NoteCard from "./components/NoteCard";
import "./App.css";

export default function App() {
  const ws = useRef(null);

  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editId, setEditId] = useState(null);

  const sendMessage = (data) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(data));
    }
  };

 
  useEffect(() => {
    ws.current = new WebSocket("ws://localhost:8080");

    ws.current.onopen = () => {
      console.log("WebSocket connected ✅");
    };

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === "ALL_NOTES") {
        setNotes(data.payload);
      }

      if (data.type === "ADD_NOTE") {
        setNotes((prev) => [data.payload, ...prev]);
      }

      if (data.type === "UPDATE_NOTE") {
        setNotes((prev) =>
          prev.map((n) =>
            n._id === data.payload._id ? data.payload : n
          )
        );
      }

      if (data.type === "DELETE_NOTE") {
        setNotes((prev) =>
          prev.filter((n) => n._id !== data.payload)
        );
      }
    };

    ws.current.onclose = () => {
      console.log("WebSocket disconnected ");
    };

    return () => ws.current.close();
  }, []);


  const addNote = () => {
    if (!title && !content) return;

    if (editId) {
      sendMessage({
        type: "UPDATE_NOTE",
        payload: {
          _id: editId,
          title,
          content
        }
      });
      setEditId(null);
    } else {
      sendMessage({
        type: "ADD_NOTE",
        payload: {
          _id: Date.now().toString(),
          title,
          content
        }
      });
    }

    setTitle("");
    setContent("");
  };

  const liveTyping = (text) => {
    if (!editId) return;

    sendMessage({
      type: "UPDATE_NOTE",
      payload: {
        _id: editId,
        title,
        content: text
      }
    });
  };


  const NotesPage = () => (
    <div className="notes">
      {notes.map((note) => (
        <NoteCard
          key={note._id}
          note={note}
          editNote={(n) => {
            setEditId(n._id);
            setTitle(n.title);
            setContent(n.content);
          }}
          deleteNote={(id) =>
            sendMessage({
              type: "DELETE_NOTE",
              payload: id
            })
          }
        />
      ))}
    </div>
  );


  return (
    <>
      <Navbar />

      <Link to="/notes" style={{ marginLeft: 20 }}>
        Open Notes
      </Link>

      <NoteBox
        title={title}
        content={content}
        setTitle={setTitle}
        setContent={setContent}
        addNote={addNote}
        liveTyping={liveTyping}
      />

      <Routes>
        <Route path="/notes" element={<NotesPage />} />
      </Routes>
    </>
  );
}
