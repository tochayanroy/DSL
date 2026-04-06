import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  BookOpen, 
  Tags, 
  BookMarked, 
  Image as ImageIcon,
  Plus
} from 'lucide-react';
import Footer from '../components/Footer';
import { statsService, userService, categoryService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([
    { label: 'Total Users', value: '0', icon: <Users className="h-8 w-8" />, color: 'bg-blue-500' },
    { label: 'Total Books', value: '0', icon: <BookOpen className="h-8 w-8" />, color: 'bg-green-500' },
    { label: 'Active Borrows', value: '0', icon: <BookMarked className="h-8 w-8" />, color: 'bg-yellow-500' },
    { label: 'Categories', value: '0', icon: <Tags className="h-8 w-8" />, color: 'bg-purple-500' },
  ]);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const [usersRes, booksRes, borrowsRes, categoriesRes] = await Promise.all([
        userService.getAllUsers(),
        statsService.getBookStats(),
        statsService.getBorrowStats(),
        categoryService.getAllCategories({ limit: 1 })
      ]);

      setStats([
        { label: 'Total Users', value: usersRes.data.count.toString(), icon: <Users className="h-8 w-8" />, color: 'bg-blue-500' },
        { label: 'Total Books', value: booksRes.data.totalBooks.toString(), icon: <BookOpen className="h-8 w-8" />, color: 'bg-green-500' },
        { label: 'Active Borrows', value: borrowsRes.data.activeBorrows.toString(), icon: <BookMarked className="h-8 w-8" />, color: 'bg-yellow-500' },
        { label: 'Categories', value: categoriesRes.data.total.toString(), icon: <Tags className="h-8 w-8" />, color: 'bg-purple-500' },
      ]);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { label: 'Add New Book', link: '/admin/books/add', icon: <Plus className="h-5 w-5" /> },
    { label: 'Manage Users', link: '/admin/users', icon: <Users className="h-5 w-5" /> },
    { label: 'Issue Book', link: '/admin/borrows/issue', icon: <BookMarked className="h-5 w-5" /> },
    { label: 'Manage Categories', link: '/admin/categories', icon: <Tags className="h-5 w-5" /> },
    { label: 'Upload Gallery', link: '/admin/gallery', icon: <ImageIcon className="h-5 w-5" /> },
  ];

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage your library system</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} text-white p-3 rounded-lg`}>
                  {stat.icon}
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.link}
                className="flex items-center space-x-3 p-4 border-2 border-gray-200 rounded-lg hover:border-primary-600 hover:bg-primary-50 transition-all"
              >
                <div className="text-primary-600">{action.icon}</div>
                <span className="font-medium text-gray-900">{action.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity Placeholder */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
          <div className="text-center py-12">
            <p className="text-gray-500">Activity log coming soon...</p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AdminDashboard;
