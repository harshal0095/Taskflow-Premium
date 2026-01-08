
import React, { useState, useEffect, useMemo } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  orderBy,
  Timestamp
} from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from './firebase';
import { useAuth } from './AuthContext';
import { Priority, Status } from './types';
import { TaskCard, LoadingSpinner, EmptyState } from './TaskComponents';
import {
  LogOut,
  Plus,
  Search,
  Filter,
  LayoutDashboard,
  CheckCircle2,
  Clock,
  Zap,
  X,
  ChevronDown
} from 'lucide-react';

export const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: Priority.MEDIUM,
    dueDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'tasks'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData = [];
      snapshot.forEach((doc) => {
        tasksData.push({ id: doc.id, ...doc.data() });
      });
      setTasks(tasksData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const stats = useMemo(() => {
    return {
      total: tasks.length,
      completed: tasks.filter(t => t.status === Status.COMPLETED).length,
      pending: tasks.filter(t => t.status === Status.PENDING).length,
      highPriority: tasks.filter(t => t.priority === Priority.HIGH).length,
    };
  }, [tasks]);

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === 'All' ? true :
        filter === 'Completed' ? task.status === Status.COMPLETED :
          filter === 'Pending' ? task.status === Status.PENDING :
            filter === 'High' ? task.priority === Priority.HIGH : true;
    return matchesSearch && matchesFilter;
  });

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === Status.PENDING ? Status.COMPLETED : Status.PENDING;
    await updateDoc(doc(db, 'tasks', id), { status: newStatus });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteDoc(doc(db, 'tasks', id));
    }
  };

  const openModal = (task) => {
    if (task) {
      setEditingTask(task);
      setFormData({
        title: task.title,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate
      });
    } else {
      setEditingTask(null);
      setFormData({
        title: '',
        description: '',
        priority: Priority.MEDIUM,
        dueDate: new Date().toISOString().split('T')[0]
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    const taskPayload = {
      ...formData,
      userId: user.uid,
      status: editingTask ? editingTask.status : Status.PENDING,
      updatedAt: Date.now()
    };

    if (editingTask) {
      await updateDoc(doc(db, 'tasks', editingTask.id), taskPayload);
    } else {
      await addDoc(collection(db, 'tasks'), {
        ...taskPayload,
        createdAt: Date.now()
      });
    }
    setIsModalOpen(false);
  };

  const handleAiImprove = async () => {
    if (!formData.title) return;
    setAiLoading(true);
    const improvedDesc = await geminiService.suggestBetterTask(formData.title, formData.description);
    const suggestedPriority = await geminiService.autoPrioritize(formData.title, improvedDesc);
    setFormData(prev => ({
      ...prev,
      description: improvedDesc,
      priority: suggestedPriority
    }));
    setAiLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-20 md:w-64 bg-white border-r border-slate-100 flex flex-col items-center py-8 z-20">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl mb-12 flex items-center justify-center shadow-lg shadow-indigo-200">
          <Zap className="text-white" size={24} />
        </div>

        <nav className="flex-1 flex flex-col gap-6 w-full px-4">
          <button className="flex items-center gap-4 p-3 rounded-xl bg-indigo-50 text-indigo-600 font-bold transition-all">
            <LayoutDashboard size={24} />
            <span className="hidden md:block">Overview</span>
          </button>
        </nav>

        <button
          onClick={() => signOut(auth)}
          className="mt-auto flex items-center gap-4 p-3 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 font-bold transition-all"
        >
          <LogOut size={24} />
          <span className="hidden md:block">Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="pl-20 md:pl-64 pt-6 pb-12 transition-all">
        <div className="max-w-6xl mx-auto px-6">

          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div>
              <h1 className="text-3xl font-black text-slate-800 tracking-tight">Welcome, {user?.displayName}</h1>
              <p className="text-slate-500 font-medium mt-1">Ready to tackle your goals for today?</p>
            </div>
            <button
              onClick={() => openModal()}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Plus size={20} />
              New Task
            </button>
          </header>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {[
              { label: 'Total Tasks', value: stats.total, color: 'indigo', icon: LayoutDashboard },
              { label: 'Completed', value: stats.completed, color: 'emerald', icon: CheckCircle2 },
              { label: 'Pending', value: stats.pending, color: 'amber', icon: Clock },
              { label: 'High Priority', value: stats.highPriority, color: 'rose', icon: Zap },
            ].map((stat, idx) => (
              <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-2xl mb-4 flex items-center justify-center bg-${stat.color}-50 text-${stat.color}-600`}>
                  <stat.icon size={24} />
                </div>
                <div className="text-2xl font-black text-slate-800">{stat.value}</div>
                <div className="text-sm font-bold text-slate-400 uppercase tracking-wide">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search your tasks..."
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm font-medium"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {['All', 'Pending', 'Completed', 'High'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-6 py-3 rounded-2xl text-sm font-bold whitespace-nowrap transition-all ${filter === f
                    ? 'bg-slate-800 text-white shadow-lg'
                    : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'
                    }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Task Grid */}
          {loading ? (
            <LoadingSpinner />
          ) : filteredTasks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredTasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleStatus={handleToggleStatus}
                  onDelete={handleDelete}
                  onEdit={openModal}
                />
              ))}
            </div>
          ) : (
            <EmptyState message={search ? "No matches found" : "Your list is clear!"} />
          )}
        </div>
      </main>

      {/* Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-xl font-black text-slate-800">{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Title</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                    placeholder="E.g., Complete project report"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-bold text-slate-700">Description</label>
                  </div>
                  <textarea
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium resize-none"
                    placeholder="Add details about this task..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Priority</label>
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none appearance-none font-bold"
                        value={formData.priority}
                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      >
                        <option value={Priority.LOW}>Low</option>
                        <option value={Priority.MEDIUM}>Medium</option>
                        <option value={Priority.HIGH}>High</option>
                      </select>
                      <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Due Date</label>
                    <input
                      type="date"
                      required
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3.5 px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-[2] py-3.5 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-95"
                >
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
