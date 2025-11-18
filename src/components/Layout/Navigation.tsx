import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  FileText, 
  Plus, 
  Users, 
  BarChart3, 
  Settings 
} from 'lucide-react';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  const { user } = useAuth();

  const getNavigationItems = () => {
    const baseItems = [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'grievances', label: 'My Grievances', icon: FileText },
      { id: 'submit', label: 'Submit Grievance', icon: Plus }
    ];

    if (user?.role === 'department_admin' || user?.role === 'super_admin') {
      baseItems.push(
        { id: 'manage', label: 'Manage Grievances', icon: Users },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 }
      );
    }

    if (user?.role === 'super_admin') {
      baseItems.push({ id: 'settings', label: 'Settings', icon: Settings });
    }

    return baseItems;
  };

  return (
    <nav className="bg-white shadow-sm border-r border-gray-200 w-64 min-h-screen">
      <div className="p-4">
        <ul className="space-y-2">
          {getNavigationItems().map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    activeTab === item.id
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;