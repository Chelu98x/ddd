import { db } from './db';
import { APIAuth } from '../../global/http';
import { socket } from '../services/socket';

export async function syncOfflineQueues(){
  if(!navigator.onLine)return;
  const queuedSOS=await db.sos.where('status').startsWith('pending').or('status').equals('failed-local').toArray();
  for(const item of queuedSOS){try{const coordinates=Array.isArray(item.coordinates)?item.coordinates:[item.longitude,item.latitude];await APIAuth.post('emergency/sos',{category:item.category,message:item.message,coordinates,contactInfo:item.contactInfo});await db.sos.delete(item.localId)}catch{await db.sos.update(item.localId,{status:'failed-local',updatedAt:new Date()})}}
  const queuedReports=await db.reports.where('status').equals('pending-local').toArray();
  for(const item of queuedReports){try{const p=item.payload?.position;const f=item.payload?.form;if(!p||!f)continue;const payload={...f,coordinates:[p.longitude,p.latitude]};await APIAuth.post('emergency/reports',payload);await db.reports.delete(item.localId)}catch{await db.reports.update(item.localId,{status:'failed-local',updatedAt:new Date()})}}

  const queuedMessages=await db.messages.where('status').notEqual('delivered').toArray();
  for(const message of queuedMessages){
    await new Promise((resolve) => {
      const timeout=setTimeout(resolve,3000);
      try {
        socket.emit('chat:message',message,async (ack)=>{
          clearTimeout(timeout);
          if(ack?.delivered) await db.messages.update(message.messageId,{status:'delivered'});
          resolve();
        });
      } catch {
        clearTimeout(timeout);
        resolve();
      }
    });
  }
}
