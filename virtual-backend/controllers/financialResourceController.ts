import { db } from '../db';
export const getFinancialResources = () => db.financialResources.get();
export const addFinancialResource = (r:any) => { const items = db.financialResources.get(); items.push({...r,id:Date.now()}); db.financialResources.set(items); return r; };
export const updateFinancialResource = (r:any) => { const items = db.financialResources.get(); const i = items.findIndex(x=>x.id===r.id); if(i>=0) items[i]=r; db.financialResources.set(items); return r; };
export const deleteFinancialResource = (id:number) => { const items = db.financialResources.get().filter(x=>x.id!==id); db.financialResources.set(items); return {}; };
