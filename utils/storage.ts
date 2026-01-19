import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../types/task';

const TASKS_KEY = '@todo_tasks';

// Guardar tareas
export const saveTasks = async (tasks: Task[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(tasks);
    await AsyncStorage.setItem(TASKS_KEY, jsonValue);
    console.log('✅ Tareas guardadas:', tasks. length);
  } catch (e) {
    console.error('❌ Error guardando tareas:', e);
  }
};

// Cargar tareas
export const loadTasks = async (): Promise<Task[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(TASKS_KEY);
    const tasks = jsonValue != null ? JSON.parse(jsonValue) : [];
    console.log('📥 Tareas cargadas:', tasks.length);
    return tasks;
  } catch (e) {
    console.error('❌ Error cargando tareas:', e);
    return [];
  }
};

// Limpiar todas las tareas
export const clearTasks = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(TASKS_KEY);
    console.log('🗑️ Tareas eliminadas');
  } catch (e) {
    console.error('❌ Error limpiando tareas:', e);
  }
};