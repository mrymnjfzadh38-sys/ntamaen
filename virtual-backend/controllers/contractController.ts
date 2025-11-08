import { db } from '../db';
export const getContractList = () => db.contracts.get();
export const getContractDetails = (id:number) => db.contracts.get().find((c:any)=>c.id===id) || null;
export const addContract = (c:any) => { const items = db.contracts.get(); items.push({...c,id:Date.now()}); db.contracts.set(items); return c; };
export const updateContract = (c:any) => { const items = db.contracts.get(); const i = items.findIndex(x=>x.id===c.id); if(i>=0) items[i]=c; db.contracts.set(items); return c; };
export const deleteContract = (id:number) => { const items = db.contracts.get().filter(x=>x.id!==id); db.contracts.set(items); return {}; };
export const addPayment = (p:any) => ({ success: true });
export const addGuarantee = (g:any) => ({ success: true });
export const addAddendum = (a:any) => ({ success: true });
