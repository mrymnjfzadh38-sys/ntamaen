import { db } from '../db';
export const getBankAccounts = () => db.bankAccounts.get();
export const addBankAccount = (b:any) => { const items = db.bankAccounts.get(); items.push({...b,id:Date.now()}); db.bankAccounts.set(items); return b; };
export const updateBankAccount = (b:any) => { const items = db.bankAccounts.get(); const i = items.findIndex(x=>x.id===b.id); if(i>=0) items[i]=b; db.bankAccounts.set(items); return b; };
export const deleteBankAccount = (id:number) => { const items = db.bankAccounts.get().filter(x=>x.id!==id); db.bankAccounts.set(items); return {}; };
