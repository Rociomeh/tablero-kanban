import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { initialColumns } from '../mockData';
import type { Column as ColumnType, Task } from '../types';

const columnGradients: Record<string, string> = {
  "col-todo": "bg-gradient-to-br from-indigo-400/90 to-purple-500/90",
  "col-inprogress": "bg-gradient-to-br from-rose-400/90 to-orange-400/90",
  "col-done": "bg-gradient-to-br from-sky-400/90 to-cyan-500/90",
};

export default function KanbanBoard() {
  const [columns, setColumns] = useState<ColumnType[]>(() => {
    const savedColumns = localStorage.getItem('kanban-data');
    return savedColumns ? JSON.parse(savedColumns) : initialColumns;
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [modalContent, setModalContent] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    localStorage.setItem('kanban-data', JSON.stringify(columns));
  }, [columns]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isModalOpen) {
        closeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceColIndex = columns.findIndex(col => col.id === source.droppableId);
    const destColIndex = columns.findIndex(col => col.id === destination.droppableId);

    const newColumns = [...columns];
    const sourceCol = newColumns[sourceColIndex];
    const destCol = newColumns[destColIndex];

    const sourceTasks = [...sourceCol.tasks];
    const destTasks = source.droppableId === destination.droppableId ? sourceTasks : [...destCol.tasks];

    const [removedTask] = sourceTasks.splice(source.index, 1);
    destTasks.splice(destination.index, 0, removedTask);

    newColumns[sourceColIndex] = { ...sourceCol, tasks: sourceTasks };
    newColumns[destColIndex] = { ...destCol, tasks: destTasks };

    setColumns(newColumns);
  };

  const openAddModal = (columnId: string) => {
    setActiveColumnId(columnId);
    setEditingTaskId(null);
    setModalContent("");
    setIsModalOpen(true);
  };

  const openEditModal = (columnId: string, task: Task) => {
    setActiveColumnId(columnId);
    setEditingTaskId(task.id);
    setModalContent(task.content);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setActiveColumnId(null);
    setEditingTaskId(null);
    setModalContent("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalContent.trim() || !activeColumnId) return;

    const newColumns = columns.map(col => {
      if (col.id === activeColumnId) {
        if (editingTaskId) {
          return {
            ...col,
            tasks: col.tasks.map(t => t.id === editingTaskId ? { ...t, content: modalContent.trim() } : t)
          };
        } else {
          const newTask: Task = { id: crypto.randomUUID(), content: modalContent.trim(), color: 'sky' };
          return { ...col, tasks: [...col.tasks, newTask] };
        }
      }
      return col;
    });

    setColumns(newColumns);
    closeModal();
  };

  const handleDeleteTask = (columnId: string, taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("¿Estás seguro de que deseas eliminar esta tarea?")) {
      const newColumns = columns.map(col => {
        if (col.id === columnId) {
          return { ...col, tasks: col.tasks.filter(task => task.id !== taskId) };
        }
        return col;
      });
      setColumns(newColumns);
    }
  };

  return (
    <div className="flex flex-col h-full select-none">
      {/* INYECCIÓN DE MICROINTERACCIONES CSS PREMIUM */}
      <style>{`
        @keyframes taskAppear {
          from { opacity: 0; transform: translateY(12px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes modalBounce {
          from { opacity: 0; transform: scale(0.93) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes backdropFade {
          from { opacity: 0; backdrop-filter: blur(0px); }
          to { opacity: 1; backdrop-filter: blur(12px); }
        }
        @keyframes softFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-task { animation: taskAppear 0.28s cubic-bezier(0.215, 0.610, 0.355, 1) forwards; }
        .animate-modal-bg { animation: backdropFade 0.2s ease-out forwards; }
        .animate-modal-card { animation: modalBounce 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .animate-soft { animation: softFade 0.3s ease-out forwards; }
      `}</style>

      {/* BARRA DE BÚSQUEDA */}
      <div className="mb-6 px-4 flex-shrink-0 flex justify-center lg:justify-end">
        <div className="relative w-full max-w-md">
          <span className="absolute inset-y-0 left-4 flex items-center text-slate-500 text-lg">
            🔍
          </span>
          <input
            type="text"
            placeholder="Buscar tareas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/40 backdrop-blur-xl border border-white/60 rounded-2xl py-3 pl-12 pr-4 text-slate-800 placeholder-slate-600 focus:outline-none focus:ring-4 focus:ring-white/60 shadow-sm transition-all font-semibold"
          />
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="h-full w-full flex flex-col lg:flex-row justify-start lg:justify-center items-center lg:items-start gap-8 overflow-y-auto lg:overflow-x-auto pb-10 pt-2 px-4">
          {columns.map((col) => {
            const filteredTasks = searchTerm 
              ? col.tasks.filter(task => task.content.toLowerCase().includes(searchTerm.toLowerCase()))
              : col.tasks;

            return (
              <Droppable key={col.id} droppableId={col.id}>
                {(provided) => (
                  <div 
                    className={`backdrop-blur-xl border border-white/50 shadow-2xl p-5 rounded-3xl w-full max-w-[340px] flex-shrink-0 flex flex-col h-[500px] lg:h-full overflow-hidden transition-all duration-300 ${
                      columnGradients[col.id] || "bg-white/20"
                    }`}
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                  >
                    <div className="flex justify-between items-center mb-6 px-2 flex-shrink-0">
                      <h2 className="font-extrabold text-xl text-white drop-shadow-md">{col.title}</h2>
                      <span className="bg-white/30 backdrop-blur-md border border-white/40 text-white text-sm px-4 py-1.5 rounded-full font-bold shadow-sm transition-all duration-300">
                        {filteredTasks.length}
                      </span>
                    </div>

                    <div className="flex flex-col gap-4 flex-grow overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/40 scrollbar-track-transparent">
                      
                      {filteredTasks.length === 0 && (
                        <div className="animate-soft flex flex-col items-center justify-center h-32 border-2 border-dashed border-white/30 rounded-2xl bg-white/5 text-white/70 shadow-inner">
                          <span className="text-2xl mb-1 opacity-80">{searchTerm ? "🕵️" : "👻"}</span>
                          <p className="text-sm font-medium">{searchTerm ? "No hay coincidencias" : "Columna vacía"}</p>
                          {!searchTerm && <p className="text-xs opacity-75 mt-1">Arrastra una tarea aquí</p>}
                        </div>
                      )}

                      {filteredTasks.map((task, index) => (
                        <Draggable 
                          key={task.id} 
                          draggableId={task.id} 
                          index={index}
                          isDragDisabled={searchTerm.length > 0}
                        >
                          {(provided, snapshot) => (
                            <div 
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              onClick={() => openEditModal(col.id, task)}
                              className={`animate-task p-5 rounded-2xl border flex justify-between items-start gap-2 group relative backdrop-blur-md bg-white/80 shadow-sm cursor-pointer transition-all duration-300 ${
                                snapshot.isDragging 
                                  ? 'border-white scale-105 rotate-2 z-50 shadow-2xl bg-white/95 ring-4 ring-black/5' 
                                  : 'border-white/50 hover:bg-white hover:-translate-y-1 hover:shadow-lg'
                              }`}
                              style={{
                                ...provided.draggableProps.style,
                                animationDelay: `${index * 0.04}s` // Efecto cascada premium al cargar
                              }}
                            >
                              <p className="text-slate-800 font-semibold flex-grow break-words leading-relaxed text-[15px]">
                                {task.content}
                              </p>
                              
                              <button
                                onClick={(e) => handleDeleteTask(col.id, task.id, e)}
                                className="text-slate-400 hover:text-red-500 hover:bg-slate-100 rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all text-xs font-bold shrink-0"
                                title="Eliminar tarea"
                              >
                                ✕
                              </button>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                    
                    <button 
                      onClick={() => openAddModal(col.id)}
                      className="mt-5 flex items-center gap-2 text-white hover:text-slate-900 hover:bg-white border border-white/40 backdrop-blur-sm transition-all w-full p-3 rounded-2xl font-bold justify-center flex-shrink-0 shadow-sm active:scale-[0.98]"
                    >
                      <span>+</span> Añadir nueva tarea
                    </button>
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>

      {/* MODAL CON ANIMACIÓN DE REBOTE ELÁSTICO */}
      {isModalOpen && (
        <div className="animate-modal-bg fixed inset-0 bg-slate-950/40 flex justify-center items-center z-50 p-4">
          <div className="animate-modal-card bg-white/95 backdrop-blur-xl p-8 rounded-3xl w-full max-w-md border border-white shadow-2xl">
            <h3 className="text-2xl font-extrabold text-slate-800 mb-6">
              {editingTaskId ? "Editar Tarea" : "Nueva Tarea"}
            </h3>
            
            <form onSubmit={handleSubmit}>
              <textarea
                autoFocus
                value={modalContent}
                onChange={(e) => setModalContent(e.target.value)}
                placeholder="Escribe los detalles aquí..."
                className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 resize-none h-32 mb-6 shadow-sm text-lg"
              />
              
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-3 text-slate-600 hover:bg-slate-100 rounded-2xl transition-all font-bold active:scale-[0.97]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!modalContent.trim()}
                  className="px-6 py-3 bg-slate-800 hover:bg-black disabled:opacity-50 text-white rounded-2xl transition-all font-bold shadow-lg active:scale-[0.97]"
                >
                  {editingTaskId ? "Guardar Cambios" : "Añadir Tarea"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}