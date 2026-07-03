// src/mockData.ts
import type { Column, TaskColor } from './types';

// Un arreglo auxiliar para asignar colores rápidamente
const getInitialColor = (index: number): TaskColor => {
  const colors: TaskColor[] = ['sky', 'emerald', 'amber', 'rose', 'violet', 'orange'];
  return colors[index % colors.length];
};

export const initialColumns: Column[] = [
  {
    id: "col-todo",
    title: "Por Hacer",
    tasks: [
      { id: "task-1", content: "Configurar el entorno del proyecto con Vite", color: getInitialColor(0) },
      { id: "task-2", content: "Definir interfaces de TypeScript", color: getInitialColor(1) }
    ]
  },
  {
    id: "col-inprogress",
    title: "En Progreso",
    tasks: [
      { id: "task-3", content: "Maquetar la interfaz del tablero Kanban", color: getInitialColor(2) }
    ]
  },
  {
    id: "col-done",
    title: "Terminado",
    tasks: [
      { id: "task-4", content: "Elegir la mejor idea para el portafolio", color: getInitialColor(3) }
    ]
  }
];