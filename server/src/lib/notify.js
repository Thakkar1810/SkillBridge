import { Notification } from '../models.js';

let ioInstance = null;

export function setSocketIo(io) {
  ioInstance = io;
}

export function getSocketIo() {
  return ioInstance;
}

/**
 * Persist a notification in MongoDB and push live over Socket.IO when connected.
 */
export async function pushNotification({ userId, type = 'info', title = 'SkillBridge', text, link = '/app/notifications' }) {
  if (!userId || !text) return null;
  const doc = await Notification.create({
    user: userId,
    type,
    title,
    text,
    link,
  });
  if (ioInstance) {
    ioInstance.to(`user:${String(userId)}`).emit('notification', {
      _id: doc._id,
      type: doc.type,
      title: doc.title,
      text: doc.text,
      link: doc.link,
      createdAt: doc.createdAt,
    });
  }
  return doc;
}
