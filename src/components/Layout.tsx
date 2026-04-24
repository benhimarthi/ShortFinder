import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutGrid, Settings, FileVideo } from 'lucide-react';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';
import { cn } from '../lib/utils';

export function Layout() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50">
      {/* Sidebar - Clean Minimalism Theme */}
      <aside className="w-16 border-r border-gray-200 bg-white flex flex-col items-center py-6 gap-8 shrink-0">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-600/20">
          V
        </div>
        <nav className="flex flex-col gap-6">
          <button className={cn(
            "p-2 rounded-lg cursor-pointer transition-all",
            location.pathname === '/' ? "text-indigo-600 bg-indigo-50" : "text-gray-400 hover:text-gray-600"
          )}>
            <LayoutGrid className="w-6 h-6" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 cursor-pointer transition-all">
            <FileVideo className="w-6 h-6" />
          </button>
          <button className="p-2 text-gray-400 hover:text-gray-600 cursor-pointer transition-all">
            <Settings className="w-6 h-6" />
          </button>
        </nav>
        <div className="mt-auto">
          <button 
            onClick={() => signOut(auth)}
            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
            title="Log out"
          >
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-400">Projects / </span>
            <span className="font-medium text-gray-900">Dashboard</span>
          </div>
          <div className="flex items-center gap-4">
             <span className="text-sm text-gray-500 font-medium hidden sm:inline">{user.email}</span>
             <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-xs uppercase">
               {user.email?.[0]}
             </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-6xl mx-auto h-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
