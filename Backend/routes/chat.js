import express from "express";
import Thread from "../models/Thread.js";
import getOpenRouterApiResponse from "../utils/openrouterai.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

router.post("/test", async (req, res) => {
    try {
        const thread = new Thread({
            threadId: "xyz",
            title: "Test Thread"
        });

        const response = await thread.save();
        res.send(response);
    }
    catch (err) {
        console.error("Error in /test route:", err);
        res.status(500).json({ error: "Internal server error" });
    }
})

router.get("/thread", authMiddleware, async (req, res) => {
    try {
        const threads = await Thread.find({ userId: req.userId }).sort({ updatedAt: -1 });
        res.json(threads);
    } catch (err) {
        console.error("Error fetching threads:", err);
        res.status(500).json({ error: "Internal server error" });
    }
})

router.get("/thread/:threadId", authMiddleware, async (req, res) => {
    const { threadId } = req.params;
    try {
        const thread = await Thread.findOne({ threadId, userId: req.userId });
        if (!thread) {
            return res.status(404).json({ error: "Thread not found" });
        }
        res.json(thread.messages);
    } catch (err) {
        console.error("Error fetching threads:", err);
        res.status(500).json({ error: "Fail to fetch chat" });
    }
})

router.delete("/thread/:threadId", authMiddleware, async (req, res) => {
    const { threadId } = req.params;
    try {
        const deletedThread = await Thread.findOneAndDelete({ threadId, userId: req.userId });

        if (!deletedThread) {
            return res.status(404).json({ error: "Thread not found" });
        }
        res.status(200).json({ message: "Thread deleted successfully" });
    } catch (err) {
        console.error("Error deleting thread:", err);
        res.status(500).json({ error: "Fail to delete chat" })
    }
});


router.post("/chat", authMiddleware, async (req, res) => {
    const { threadId, message } = req.body;

    if (!threadId || !message) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    try {
        let thread = await Thread.findOne({ threadId, userId: req.userId });
        if (!thread) {
            //Create new thread in db
            thread = new Thread({
                userId: req.userId,
                threadId,
                title: message,
                messages: [{ role: "user", content: message }]
            });
        } else {
            thread.messages.push({ role: "user", content: message });
        }
        const assistantReply = await getOpenRouterApiResponse(message);

        thread.messages.push({ role: "assistant", content: assistantReply });
        thread.updatedAt = new Date();

        await thread.save();
        res.json({ reply: assistantReply, threadId });
    } catch (err) {
        console.error("Error in /chat route:", err);
        res.status(500).json({ error: err.message, stack: err.stack });
    }
})


export default router;