import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useGrievances } from '../../context/GrievanceContext';
import StatsCard from './StatsCard';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  TrendingUp,
  Users
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { grievances, loading } = useGrievances();

  const getUserGrievances = () => {
    if (!user) return [];
    return grievances.filter(g => g.submittedBy === user.id);
  };

  const getDepartmentGrievances = () => {
    if (!user?.department) return grievances;
    return grievances.filter(g => g.department === user.department);
  };

  const getStatsForRole = () => {
    if (user?.role === 'citizen') {
      const userGrievances = getUserGrievances();
      return {
        total: userGrievances.length,
        pending: userGrievances.filter(g => ['submitted', 'under_review'].includes(g.status)).length,
        inProgress: userGrievances.filter(g => g.status === 'in_progress').length,
        resolved: userGrievances.filter(g => ['resolved', 'closed'].includes(g.status)).length
      };
    } else if (user?.role === 'department_admin') {
      const deptGrievances = getDepartmentGrievances();
      return {
        total: deptGrievances.length,
        pending: deptGrievances.filter(g => ['submitted', 'under_review'].includes(g.status)).length,
        inProgress: deptGrievances.filter(g => g.status === 'in_progress').length,
        resolved: deptGrievances.filter(g => ['resolved', 'closed'].includes(g.status)).length
      };
    } else {
      return {
        total: grievances.length,
        pending: grievances.filter(g => ['submitted', 'under_review'].includes(g.status)).length,
        inProgress: grievances.filter(g => g.status === 'in_progress').length,
        resolved: grievances.filter(g => ['resolved', 'closed'].includes(g.status)).length
      };
    }
  };

  const getRecentGrievances = () => {
    let relevantGrievances = grievances;
    
    if (user?.role === 'citizen') {
      relevantGrievances = getUserGrievances();
    } else if (user?.role === 'department_admin') {
      relevantGrievances = getDepartmentGrievances();
    }
    
    return relevantGrievances
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'under_review':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in_progress':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'closed':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = getStatsForRole();
  const recentGrievances = getRecentGrievances();

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name}
        </h1>
        <p className="text-gray-600 mt-1">
          {user?.role === 'citizen' 
            ? 'Track your grievances and submit new ones.' 
            : user?.role === 'department_admin'
            ? `Manage grievances for ${user.department}`
            : 'System overview and administration.'
          }
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Grievances"
          value={stats.total}
          icon={FileText}
          color="blue"
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Pending Review"
          value={stats.pending}
          icon={Clock}
          color="yellow"
          trend={{ value: 8, isPositive: false }}
        />
        <StatsCard
          title="In Progress"
          value={stats.inProgress}
          icon={TrendingUp}
          color="purple"
          trend={{ value: 15, isPositive: true }}
        />
        <StatsCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle}
          color="green"
          trend={{ value: 23, isPositive: true }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View All
            </button>
          </div>
          <div className="space-y-3">
            {recentGrievances.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No recent activity</p>
            ) : (
              recentGrievances.map((grievance) => (
                <div key={grievance.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {grievance.title}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeColor(grievance.status)}`}>
                        {grievance.status.replace('_', ' ')}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getPriorityBadgeColor(grievance.priority)}`}>
                        {grievance.priority}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Updated {new Date(grievance.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <button className="w-full flex items-center space-x-3 p-3 text-left border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Submit New Grievance</p>
                <p className="text-sm text-gray-600">Report a new issue or complaint</p>
              </div>
            </button>
            
            {(user?.role === 'department_admin' || user?.role === 'super_admin') && (
              <button className="w-full flex items-center space-x-3 p-3 text-left border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <Users className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Manage Grievances</p>
                  <p className="text-sm text-gray-600">Review and update grievance status</p>
                </div>
              </button>
            )}

            <button className="w-full flex items-center space-x-3 p-3 text-left border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">View Analytics</p>
                <p className="text-sm text-gray-600">Check grievance trends and statistics</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;