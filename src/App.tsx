import KanbanBoard from './components/KanbanBoard';

function App() {
  return (
    <div className="w-full h-screen bg-gradient-to-br from-orange-500 via-cyan-300 to-fuchsia-400 font-sans flex flex-col overflow-hidden selection:bg-white/30">
      {/* El comentario ahora está aquí adentro, donde sí es válido */}
      
      {/* Header estilo cristal puro */}
      <header className="p-6 border-white/40 backdrop-blur-xl flex-shrink-0 z-10">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-center text-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight mb-1">
              Gestión de tareas
            </h1>
            <p className="text-slate-600 font-medium text-sm">Organiza tus tiempos</p>
          </div>
        </div>
      </header>
      
      <main className="flex-grow w-full overflow-hidden p-6 max-w-screen-2xl mx-auto z-0">
        <KanbanBoard />
      </main>
    </div>
  );
}

export default App;