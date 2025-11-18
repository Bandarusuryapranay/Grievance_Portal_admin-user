import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useGrievances } from '../../context/GrievanceContext';
import StatsCard from '../Dashboard/StatsCard';
import { 
  BarChart3, 
  TrendingUp, 
  PieChart, 
  Calendar,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

const Analytics: React.FC = () => {
  const { user } = useAuth();
  const { grievances, getGrievancesByDepartment } = useGrievances();

  const getRelevantGrievances = () => {
    if (user?.role === 'super_admin') {
      return grievances;
    } else if (user?.role === 'department_admin' && user.department) {
      return getGrievancesByDepartment(user.department);
    }
    return [];
  };

  const relevantGrievances = getRelevantGrievances();

  const getStatusCounts = () => {
    return {
      submitted: relevantGrievances.filter(g => g.status === 'submitted').length,
      under_review: relevantGrievances.filter(g => g.status === 'under_review').length,
      in_progress: relevantGrievances.filter(g => g.status === 'in_progress').length,
      resolved: relevantGrievances.filter(g => g.status === 'resolved').length,
      closed: relevantGrievances.filter(g => g.status === 'closed').length
    };
  };

  const getCategoryCounts = () => {
    const counts: { [key: string]: number } = {};
    relevantGrievances.forEach(g => {
      counts[g.category] = (counts[g.category] || 0) + 1;
    });
    return Object.entries(counts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);
  };

  const getPriorityCounts = () => {
    return {
      urgent: relevantGrievances.filter(g => g.priority === 'urgent').length,
      high: relevantGrievances.filter(g => g.priority === 'high').length,
      medium: relevantGrievances.filter(g => g.priority === 'medium').length,
      low: relevantGrievances.filter(g => g.priority === 'low').length
    };
  };

  const getMonthlyTrends = () => {
    const months = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      return date.toLocaleDateString('en', { month: 'short' });
    }).reverse();

    // Mock data for demo
    const data = [15, 23, 18, 31, 28, 35];
    
    return months.map((month, index) => ({
      month,
      count: data[index]
    }));
  };

  const statusCounts = getStatusCounts();
  const categoryCounts = getCategoryCounts();
  const priorityCounts = getPriorityCounts();
  const monthlyTrends = getMonthlyTrends();

  const totalGrievances = relevantGrievances.length;
  const resolvedPercentage = totalGrievances > 0 
    ? Math.round(((statusCounts.resolved + statusCounts.closed) / totalGrievances) * 100)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-600 mt-1">
          {user?.role === 'super_admin' 
            ? 'Comprehensive analytics across all departments'
            : `Analytics for ${user?.department} department`
          }
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Grievances"
          value={totalGrievances}
          icon={FileText}
          color="blue"
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Resolution Rate"
          value={`${resolvedPercentage}%`}
          icon={CheckCircle}
          color="green"
          trend={{ value: 8, isPositive: true }}
        />
        <StatsCard
          title="Avg. Response Time"
          value="2.3 days"
          icon={Clock}
          color="yellow"
          trend={{ value: 15, isPositive: false }}
        />
        <StatsCard
          title="High Priority"
          value={priorityCounts.urgent + priorityCounts.high}
          icon={AlertTriangle}
          color="red"
          trend={{ value: 5, isPositive: false }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Status Distribution</h2>
            <PieChart className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            {Object.entries(statusCounts).map(([status, count]) => {
              const percentage = totalGrievances > 0 ? Math.round((count / totalGrievances) * 100) : 0;
              const colors = {
                submitted: 'bg-blue-500',
                under_review: 'bg-yellow-500',
                in_progress: 'bg-purple-500',
                resolved: 'bg-green-500',
                closed: 'bg-gray-500'
              };
              
              return (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${colors[status as keyof typeof colors]}`}></div>
                    <span className="text-sm font-medium text-gray-900 capitalize">
                      {status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">{count}</span>
                    <span className="text-xs text-gray-500">({percentage}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Top Categories</h2>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            {categoryCounts.map(([category, count], index) => {
              const percentage = totalGrievances > 0 ? Math.round((count / totalGrievances) * 100) : 0;
              const maxCount = Math.max(...categoryCounts.map(([,c]) => c));
              const barWidth = maxCount > 0 ? (count / maxCount) * 100 : 0;
              
              return (
                <div key={category}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">{category}</span>
                    <span className="text-sm text-gray-600">{count}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${barWidth}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Monthly Trends</h2>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            {monthlyTrends.map((item, index) => {
              const maxCount = Math.max(...monthlyTrends.map(d => d.count));
              const barHeight = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
              
              return (
                <div key={item.month} className="flex items-end space-x-3">
                  <div className="w-12 text-xs text-gray-600 text-center">
                    {item.month}
                  </div>
                  <div className="flex-1 flex items-end">
                    <div 
                      className="bg-gradient-to-t from-blue-500 to-blue-400 w-full rounded-t transition-all duration-300 min-h-[4px]"
                      style={{ height: `${Math.max(barHeight, 4)}px` }}
                    ></div>
                  </div>
                  <div className="w-8 text-xs text-gray-600 text-right">
                    {item.count}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Priority Levels</h2>
            <AlertTriangle className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            {Object.entries(priorityCounts).map(([priority, count]) => {
              const percentage = totalGrievances > 0 ? Math.round((count / totalGrievances) * 100) : 0;
              const colors = {
                urgent: 'bg-red-500',
                high: 'bg-orange-500',
                medium: 'bg-yellow-500',
                low: 'bg-green-500'
              };
              
              return (
                <div key={priority} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${colors[priority as keyof typeof colors]}`}></div>
                    <span className="text-sm font-medium text-gray-900 capitalize">{priority}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">{count}</span>
                    <span className="text-xs text-gray-500">({percentage}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Performance Metrics</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">2.3</div>
            <div className="text-sm font-medium text-gray-900">Avg. Response Time</div>
            <div className="text-xs text-gray-500">days</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">87%</div>
            <div className="text-sm font-medium text-gray-900">Satisfaction Rate</div>
            <div className="text-xs text-gray-500">based on feedback</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">4.2</div>
            <div className="text-sm font-medium text-gray-900">Avg. Rating</div>
            <div className="text-xs text-gray-500">out of 5.0</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;