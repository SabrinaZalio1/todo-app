export interface Task {
    id: string;
    title: string;
    description: string;
    completed: boolean;
    imageUri?: string;  // Opcional: imagen de la tarea
    createdAt: string;
    completedAt?: string;
  }