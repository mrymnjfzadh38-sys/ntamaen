import { db } from '../db';
export const getAccessLevels = () => db.accessLevels.get?.() || [];
export const addAccessLevel = (a:any) => { const items = db.accessLevels.get?.() || []; items.push({...a,id:Date.now()}); db.accessLevels.set?.(items); return a; };
export const updateAccessLevel = (a:any) => { const items = db.accessLevels.get?.() || []; const i = items.findIndex((x:any)=>x.id===a.id); if(i>=0) items[i]=a; db.accessLevels.set?.(items); return a; };
export const deleteAccessLevel = (id:number) => { const items = db.accessLevels.get?.() || []; const updated = items.filter((x:any)=>x.id!==id); db.accessLevels.set?.(updated); return {}; };
