
import React from 'react';
import { Priority, Status } from './types';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Trash2, 
  Edit3, 
  Calendar, 
  Sparkles,
  Search,
  Plus,
  Filter
} from 'lucide-react';

export const TaskCard = ({ task, onToggleStatus, onDelete, onEdit }) => {
  const isCompleted = task.status === Status.COMPLETED;

  const priorityColors = {
    [Priority.HIGH]: 'bg-rose-100 text-rose-700 border-rose-200',
    [Priority.MEDIUM]: 'bg-amber-100 text-amber-700 border-amber-200',
    [Priority.LOW]: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  };

  return (
    <div className={`group relative bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all duration-300 ${isCompleted ? 'opacity-75' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${priorityColors[task.priority]}`}>
              {task.priority}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${isCompleted ? 'bg-indigo-100 text-indigo-700 border-indigo-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
              {task.status}
            </span>
          </div>
          <h3 className={`text-lg font-bold text-slate-800 dark:text-slate-100 mb-1 ${isCompleted ? 'line-through decoration-slate-400' : ''}`}>
            {task.title}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">
            {task.description}
          </p>
          <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
            <div className="flex items-center gap-1.5">
              <Calendar size={14} />
              <span>{new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col gap-2">
          <button 
            onClick={() => onToggleStatus(task.id, task.status)}
            className={`p-2 rounded-xl transition-colors ${isCompleted ? 'bg-indigo-500 text-white' : 'bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
          >
            <CheckCircle size={20} />
          </button>
          <button 
            onClick={() => onEdit(task)}
            className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Edit3 size={20} />
          </button>
          <button 
            onClick={() => onDelete(task.id)}
            className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-8">
    <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-500 border-t-transparent"></div>
  </div>
);

export const EmptyState = ({ message = "No tasks found" }) => (
  <div className="flex flex-col items-center justify-center p-12 text-center">
    <div className="bg-indigo-50 p-6 rounded-full mb-4">
      <Clock size={48} className="text-indigo-400" />
    </div>
    <h3 className="text-xl font-bold text-slate-800 mb-2">{message}</h3>
    <p className="text-slate-500 max-w-xs">Organize your workflow by adding your first task to this collection.</p>
  </div>
);
