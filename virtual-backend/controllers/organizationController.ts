import { db } from '../db';
export const getOrgUnits = () => db.orgUnits.get();
export const addOrgUnit = (u:any) => { const items = db.orgUnits.get(); items.push({...u,id: u.id || Date.now()}); db.orgUnits.set(items); return u; };
export const updateOrgUnit = (u:any) => { const items = db.orgUnits.get(); const i = items.findIndex(x=>x.id===u.id); if(i>=0) items[i]=u; db.orgUnits.set(items); return u; };
export const deleteOrgUnit = (id:string) => { const items = db.orgUnits.get().filter(x=>x.id!==id); db.orgUnits.set(items); return {}; };
