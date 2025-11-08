import type { Task } from '../../types';
import { db } from '../db';

export const getTasks = (): Task[] => {
    return db.tasks.get();
};
