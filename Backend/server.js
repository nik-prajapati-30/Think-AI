import express from "express";
import "dotenv/config";
import cors from "cors";
import mongoose from "mongoose";
import chatRoutes from "./routes/chat.js";
import authRoutes from "./routes/auth.js";

const app = express();
const PORT = 8080;

console.log(process.env.OPENROUTER_API_KEY ? "API key loaded" : "API key missing");

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api", chatRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    connectDB();
});

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");
    } catch (error) {
        console.log("Error connecting to MongoDB:", error);
    }
};

// app.post("/test", async (req, res) => {

//     const options = {
//         method: "POST",
//         headers: {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`
//         },
//         body: JSON.stringify({
//             model: "stealth/ox-alpha",
//             messages: [
//                 {
//                     role: "user",
//                     content: req.body.message
//                 }
//             ]
//         })
//     };

//     try {
//         const response = await fetch(
//             "https://openrouter.ai/api/v1/chat/completions",
//             options
//         );

//         const data = await response.json();

//         // console.log(data.choices[0].message.content);

//         res.json(data.choices[0].message.content);

//     } catch (err) {
//         console.log(err);
//         res.status(500).json({ error: err.message });
//     }
// });