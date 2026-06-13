import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

function App() {
  const [text, setText] = useState("");

  const [status, setStatus] = useState("Saved");

   const documentId =window.location.pathname.slice(1) || "doc1";

  useEffect(() => {

  socket.emit(
    "join-document",
    documentId
  );

  socket.on(
    "load-document",
    (content) => {
      setText(content);
    }
  );

  socket.on(
    "receive-changes",
    (data) => {
      setText(data);
    }
  );

  return () => {
    socket.off("load-document");
    socket.off("receive-changes");
  };

}, []);
  useEffect(() => {

  const interval = setInterval(() => {

    socket.emit("save-document", {
      documentId,
      content: text
    });
    setStatus("Saved");

  }, 2000);

  return () => clearInterval(interval);

}, [text]);

  const handleChange = (e) => {
  const value = e.target.value;

  setText(value);
  setStatus("Saving...");

  socket.emit("send-changes", {
    documentId,
    content: value,
  });
};

  return (
  <div style={{ maxWidth: "1000px",
    margin: "20px auto",
    padding: "20px" }}>
    <h1>Collaborative Editor</h1>

    <h2>Document: {documentId}</h2>

    <p><strong>Status:</strong> {status}</p>

    <textarea
  value={text}
  onChange={handleChange}
  style={{
    width: "100%",
    height: "500px",
    padding: "15px",
    fontSize: "16px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    boxSizing: "border-box"
  }}
/>
  </div>
);
}

export default App;