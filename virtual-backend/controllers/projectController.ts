import { db } from '../db';
export const getProjects = () => db.projects.get();
export const addProject = (p:any) => { const items = db.projects.get(); items.push({...p,id:Date.now()}); db.projects.set(items); return p; };
export const updateProject = (p:any) => { const items = db.projects.get(); const i = items.findIndex(x=>x.id===p.id); if(i>=0) items[i]=p; db.projects.set(items); return p; };
export const deleteProject = (id:number) => { const items = db.projects.get().filter(x=>x.id!==id); db.projects.set(items); return {}; };
export const injectFunds = (id:number, amount:number, allocationNumber?:string, allocationDate?:string, financialResourceId?:number) => ({ success: true });
export const transferFunds = (fromId:number, toId:number, amount:number) => ({ success: true });
