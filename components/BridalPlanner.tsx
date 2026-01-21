
import React, { useState, useEffect } from 'react';
import { BridalTask, UserProfile } from '../types';
import { api } from '../services/api';

interface BridalPlannerProps {
  user: UserProfile;
}

const BridalPlanner: React.FC<BridalPlannerProps> = ({ user }) => {
  const [activeSubTab, setActiveSubTab] = useState<'Checklist' | 'Moodboard'>('Checklist');
  const [tasks, setTasks] = useState<BridalTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const data = await api.getTasks(user.id);
        setTasks(data);
      } catch (err) {
        console.error("Failed to fetch tasks:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [user.id]);

  const toggleTask = async (id: string, currentStatus: boolean) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !currentStatus } : t));
    try {
      await api.updateTask(id, !currentStatus);
    } catch (err) {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: currentStatus } : t));
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setIsAdding(true);
    try {
      const task = await api.createTask(user.id, newTask, 'Personal');
      setTasks(prev => [...prev, task]);
      setNewTask('');
    } catch (err) {
      alert("Failed to add task.");
    } finally {
      setIsAdding(false);
    }
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  return (
    <div className="p-4 space-y-6 pb-20">
      <div className="bg-maroon text-white rounded-[2.5rem] p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
        <h2 className="text-3xl font-bold mb-1">Bridal Planner</h2>
        <p className="text-white/70 text-sm mb-6">Nikah Countdown in Srinagar</p>
        
        <div className="space-y-3">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em] text-tilla">
            <span>Overall Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 w-full bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-tilla transition-all duration-700" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      </div>

      {/* Sub-Tabs for Planner */}
      <div className="flex bg-gray-100 p-1 rounded-2xl border border-gray-200">
        <button 
          onClick={() => setActiveSubTab('Checklist')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeSubTab === 'Checklist' ? 'bg-white text-maroon shadow-sm' : 'text-gray-400'}`}
        >
          Timeline
        </button>
        <button 
          onClick={() => setActiveSubTab('Moodboard')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeSubTab === 'Moodboard' ? 'bg-white text-maroon shadow-sm' : 'text-gray-400'}`}
        >
          Moodboard
        </button>
      </div>

      {activeSubTab === 'Checklist' ? (
        <div className="space-y-6 animate-fade-in">
          <form onSubmit={handleAddTask} className="relative group">
            <input 
              type="text" value={newTask} onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add specialized Nikah task..."
              className="w-full bg-white border border-gray-200 rounded-2xl py-4 pl-5 pr-14 shadow-sm focus:border-maroon focus:outline-none transition-all text-sm font-medium"
            />
            <button type="submit" disabled={isAdding || !newTask} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-maroon text-white rounded-xl flex items-center justify-center disabled:opacity-50">
              {isAdding ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-plus"></i>}
            </button>
          </form>

          <div className="space-y-3">
            {loading ? (
              [1, 2, 3].map(i => <div key={i} className="h-20 shimmer rounded-3xl"></div>)
            ) : tasks.map(task => (
              <div 
                key={task.id} onClick={() => toggleTask(task.id, task.completed)}
                className={`flex items-center gap-4 p-5 rounded-[2rem] border transition-all cursor-pointer group ${task.completed ? 'bg-gray-50/50 opacity-60' : 'bg-white border-gray-100 shadow-sm hover:border-maroon/20'}`}
              >
                <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-green-500 border-green-500' : 'border-gray-200'}`}>
                  {task.completed && <i className="fa-solid fa-check text-white text-[10px]"></i>}
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-bold ${task.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>{task.task}</p>
                  <span className="text-[9px] uppercase font-black text-tilla tracking-widest">{task.category}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 animate-fade-in">
          {/* Mock Moodboard Items - In a real app these would come from the AI Stylist saves */}
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="aspect-square bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm relative group">
               <img src={`https://picsum.photos/seed/mood${i}/300`} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt="mood" />
               <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors"></div>
               <button className="absolute top-2 right-2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-maroon shadow-md"><i className="fa-solid fa-share-nodes text-xs"></i></button>
               <div className="absolute bottom-3 left-3">
                  <span className="text-[8px] font-black bg-maroon text-white px-2 py-0.5 rounded uppercase tracking-tighter">AI Look #{i}</span>
               </div>
            </div>
          ))}
          <div className="aspect-square bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-white hover:border-tilla/50 transition-all">
             <i className="fa-solid fa-plus-circle text-2xl mb-2"></i>
             <span className="text-[10px] font-black uppercase tracking-widest">Add Look</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default BridalPlanner;
