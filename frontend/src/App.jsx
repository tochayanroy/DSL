import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Books from './pages/Books';
import BookDetails from './pages/BookDetails';
import Categories from './pages/Categories';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Gallery from './pages/Gallery';
import AdminDashboard from './pages/AdminDashboard';
import MyBorrows from './pages/MyBorrows';
import AddBook from './pages/AddBook';
import ManageUsers from './pages/ManageUsers';
import IssueBook from './pages/IssueBook';
import ManageCategories from './pages/ManageCategories';
import UploadGallery from './pages/UploadGallery';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />
      
      <main className="flex-1">
        <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={user ? <Navigate to="/" replace /> : <Register />}
        />

        {/* Public Pages (accessible without login) */}
        <Route path="/" element={<Home />} />
        <Route path="/books" element={<Books />} />
        <Route path="/books/:id" element={<BookDetails />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/gallery" element={<Gallery />} />

        {/* Protected Routes (require login) */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-borrows"
          element={
            <ProtectedRoute>
              <MyBorrows />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/books/add"
          element={
            <ProtectedRoute requiredRole={['admin', 'librarian']}>
              <AddBook />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requiredRole={['admin', 'librarian']}>
              <ManageUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/borrows/issue"
          element={
            <ProtectedRoute requiredRole={['admin', 'librarian']}>
              <IssueBook />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute requiredRole={['admin', 'librarian']}>
              <ManageCategories />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/gallery"
          element={
            <ProtectedRoute requiredRole={['admin', 'librarian']}>
              <UploadGallery />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requiredRole={['admin', 'librarian']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Catch all - redirect to home */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
      </main>
    </div>
  );
}

export default App;
