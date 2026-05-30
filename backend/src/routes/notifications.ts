import express from "express";
import Notification from "../models/Notification";
import { authenticateJWT, AuthRequest } from "../middleware/auth";

const router = express.Router();
router.use(authenticateJWT);

router.get("/", async (req: AuthRequest, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user!.id }).sort({ createdAt: -1 }).limit(20);
    const unreadCount = await Notification.countDocuments({ userId: req.user!.id, isRead: false });
    res.json({ notifications, unreadCount });
  } catch (error) {
    next(error);
  }
});

router.put("/read-all", async (req: AuthRequest, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user!.id, isRead: false }, { isRead: true });
    res.json({ message: "All notifications marked as read." });
  } catch (error) {
    next(error);
  }
});

router.put("/:id/read", async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    await Notification.updateOne({ _id: id, userId: req.user!.id }, { isRead: true });
    res.json({ message: "Notification marked as read." });
  } catch (error) {
    next(error);
  }
});

export default router;
