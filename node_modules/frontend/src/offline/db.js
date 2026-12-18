import Dexie from 'dexie';

export const db = new Dexie('quakeconnect');
db.version(1).stores({
  sos: 'localId, status, createdAt',
  reports: 'localId, status, createdAt',
  messages: 'messageId, roomId, status, createdAt',
  emergencyCache: 'key, updatedAt'
});
