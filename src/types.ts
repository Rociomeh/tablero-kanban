// src/types.ts

// Definimos los nombres de los colores claros que usaremos de Tailwind
export type TaskColor = 'emerald' | 'sky' | 'rose' | 'amber' | 'violet' | 'orange';

export interface Task {
  id: string;
  content: string;
  color: TaskColor; // Agregamos la propiedad obligatoria de color
}

export interface Column {
  id: string;
  title: string;
  tasks: Task[];
}