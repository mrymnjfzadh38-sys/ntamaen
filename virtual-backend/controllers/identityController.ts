import { db } from '../db';

export const login = (username: string, password: string) => ({ success: true, token: 'mock-token', userId: 6 });
export const getSystemUsers = () => db.systemUsers.get();
export const addSystemUser = (user: any) => { const users = db.systemUsers.get(); const id = Date.now(); users.push({ ...user, id }); db.systemUsers.set(users); return user; };
export const updateSystemUser = (user: any) => { const users = db.systemUsers.get(); const i = users.findIndex(u=>u.id===user.id); if(i>=0) users[i]=user; db.systemUsers.set(users); return user; };
export const defineSystemUser = (id: number, payload: any) => ({ id, ...payload });
export const deleteSystemUser = (id: number) => { const users = db.systemUsers.get().filter(u=>u.id!==id); db.systemUsers.set(users); return {}; };

export const getBeneficiaries = () => db.beneficiaries.get();
export const addBeneficiary = (b: any) => { const items = db.beneficiaries.get(); items.push({ ...b, id: Date.now()}); db.beneficiaries.set(items); return b; };
export const updateBeneficiary = (b: any) => { const items = db.beneficiaries.get(); const i = items.findIndex(x=>x.id===b.id); if(i>=0) items[i]=b; db.beneficiaries.set(items); return b; };
export const deleteBeneficiary = (id: number) => { const items = db.beneficiaries.get().filter(x=>x.id!==id); db.beneficiaries.set(items); return {}; };

export const getPettyCashHolders = () => db.pettyCashHolders.get();
export const addPettyCashHolder = (h:any) => { const items = db.pettyCashHolders.get(); items.push({...h,id:Date.now()}); db.pettyCashHolders.set(items); return h; };
export const updatePettyCashHolder = (h:any) => { const items = db.pettyCashHolders.get(); const i = items.findIndex(x=>x.id===h.id); if(i>=0) items[i]=h; db.pettyCashHolders.set(items); return h; };
export const deletePettyCashHolder = (id:number) => { const items = db.pettyCashHolders.get().filter(x=>x.id!==id); db.pettyCashHolders.set(items); return {}; };
export const updateAllPettyCashLimits = (limit:number) => { const items = db.pettyCashHolders.get().map(h=>({ ...h, pettyCashLimit: limit })); db.pettyCashHolders.set(items); return items; };

export const getRoles = () => db.roles.get();
export const addRole = (r:any) => { const items = db.roles.get(); items.push({...r,id:Date.now()}); db.roles.set(items); return r; };
export const updateRole = (r:any) => { const items = db.roles.get(); const i = items.findIndex(x=>x.id===r.id); if(i>=0) items[i]=r; db.roles.set(items); return r; };
export const deleteRole = (id:number) => { const items = db.roles.get().filter(x=>x.id!==id); db.roles.set(items); return {}; };
