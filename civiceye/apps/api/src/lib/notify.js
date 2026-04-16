const { Notification } = require("../models/Notification");

async function notifyStatusChange({ userId, complaintId, newStatus }) {
  const title = "Complaint status updated";
  const message = `Your complaint is now marked as "${newStatus}".`;
  await Notification.create({
    userId,
    type: "status_change",
    title,
    message,
    complaintId,
  });
}

module.exports = { notifyStatusChange };

