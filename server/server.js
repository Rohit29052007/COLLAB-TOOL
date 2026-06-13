const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
require("dotenv").config();
const mongoose = require("mongoose");
const Document = require("./models/Document");

const app = express();

app.use(cors());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

io.on("connection", (socket) => {
    console.log("User connected");

    socket.on("join-document", async (documentId) => {

    socket.join(documentId);

    let document = await Document.findOne({
        documentId: documentId
    });

    if (!document) {

        document = await Document.create({
            documentId: documentId,
            content: ""
        });

    }

    socket.emit(
        "load-document",
        document.content
    );

});

socket.on("send-changes", ({ documentId, content }) => {
    socket.to(documentId).emit(
        "receive-changes",
        content
    );
});
socket.on("save-document", async ({ documentId, content }) => {

    await Document.findOneAndUpdate(
        { documentId },
        { content },
        {
            upsert: true,
            new: true
        }
    );

});
    socket.on("disconnect", () => {
        console.log("User disconnected");
    });
});

server.listen(5000, () => {
    console.log("Server running on port 5000");
});