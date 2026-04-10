import Log from "../models/log.model.js";

// Call this function from other controllers to record an action
export const createLog = async ({ user, action, description, ip, status = "Success" }) => {
  try {
    await Log.create({
      user: user?.id,
      username: user?.username || "System",
      role: user?.role,
      action,
      description,
      ip,
      status,
    });
  } catch (err) {
    console.error("Logging failed:", err.message);
    // never throw — logging should never break the main flow
  }
};

// Admin fetches all logs
export const getAllLogs = async (req, res) => {
  try {
    const logs = await Log.find()
      .populate("user", "username email")
      .sort({ createdAt: -1 })
      .limit(200); // last 200 actions

    res.status(200).json({
      message: "Logs fetched successfully",
      total: logs.length,
      logs,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching logs", error: error.message });
  }
};