import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookMarked, Search, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Footer from '../components/Footer';

const IssueBook = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [searchUser, setSearchUser] = useState('');
  const [searchBook, setSearchBook] = useState('');
  
  const [formData, setFormData] = useState({
    userId: '',
    bookId: '',
    dueDate: ''
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchBooks();
    
    // Set default due date to 14 days from now
    const defaultDueDate = new Date();
    defaultDueDate.setDate(defaultDueDate.getDate() + 14);
    setFormData(prev => ({
      ...prev,
      dueDate: defaultDueDate.toISOString().split('T')[0]
    }));
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/User/allUsers');
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchBooks = async () => {
    try {
      const response = await api.get('/Book/getAllBook', {
        params: { limit: 100, available: true }
      });
      setBooks(response.data.books || []);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.userId || !formData.bookId || !formData.dueDate) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/Borrow/', formData);
      toast.success('Book issued successfully!');
      
      // Reset form
      setFormData({
        userId: '',
        bookId: '',
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
      setSearchUser('');
      setSearchBook('');
    } catch (error) {
      console.error('Error issuing book:', error);
      toast.error(error.response?.data?.error || 'Failed to issue book');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchUser.toLowerCase()) ||
    user.email.toLowerCase().includes(searchUser.toLowerCase()) ||
    user.membershipId?.toLowerCase().includes(searchUser.toLowerCase())
  );

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchBook.toLowerCase()) ||
    book.author.toLowerCase().includes(searchBook.toLowerCase()) ||
    book.firstBookId?.toLowerCase().includes(searchBook.toLowerCase())
  );

  const selectedUser = users.find(u => u._id === formData.userId);
  const selectedBook = books.find(b => b._id === formData.bookId);

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Issue Book</h1>
          <p className="text-gray-600 mt-2">Issue a book to a library member</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Select User */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Select User</h2>
              
              {/* User Search */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchUser}
                    onChange={(e) => setSearchUser(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Selected User Display */}
              {selectedUser && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="font-semibold text-blue-900">{selectedUser.name}</p>
                  <p className="text-sm text-blue-700">{selectedUser.email}</p>
                  <p className="text-sm text-blue-700">ID: {selectedUser.membershipId}</p>
                </div>
              )}

              {/* User List */}
              <div className="max-h-64 overflow-y-auto space-y-2">
                {filteredUsers.map((user) => (
                  <div
                    key={user._id}
                    onClick={() => setFormData(prev => ({ ...prev, userId: user._id }))}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      formData.userId === user._id
                        ? 'bg-blue-50 border-blue-500'
                        : 'hover:bg-gray-50 border-gray-200'
                    }`}
                  >
                    <p className="font-medium text-gray-900">{user.name}</p>
                    <p className="text-sm text-gray-600">{user.email}</p>
                    <p className="text-xs text-gray-500">ID: {user.membershipId}</p>
                  </div>
                ))}
              </div>

              {filteredUsers.length === 0 && (
                <p className="text-center text-gray-500 py-4">No users found</p>
              )}
            </div>

            {/* Select Book */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Book</h2>
              
              {/* Book Search */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search books..."
                    value={searchBook}
                    onChange={(e) => setSearchBook(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Selected Book Display */}
              {selectedBook && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="font-semibold text-green-900">{selectedBook.title}</p>
                  <p className="text-sm text-green-700">by {selectedBook.author}</p>
                  <p className="text-sm text-green-700">Available: {selectedBook.availableCopies}</p>
                </div>
              )}

              {/* Book List */}
              <div className="max-h-64 overflow-y-auto space-y-2">
                {filteredBooks.map((book) => (
                  <div
                    key={book._id}
                    onClick={() => setFormData(prev => ({ ...prev, bookId: book._id }))}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      formData.bookId === book._id
                        ? 'bg-green-50 border-green-500'
                        : 'hover:bg-gray-50 border-gray-200'
                    } ${book.availableCopies <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <p className="font-medium text-gray-900">{book.title}</p>
                    <p className="text-sm text-gray-600">{book.author}</p>
                    <div className="flex justify-between items-center mt-1">
                      <p className="text-xs text-gray-500">ID: {book.firstBookId}</p>
                      <span className={`text-xs px-2 py-1 rounded ${
                        book.availableCopies > 0 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {book.availableCopies > 0 ? `${book.availableCopies} available` : 'Not available'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {filteredBooks.length === 0 && (
                <p className="text-center text-gray-500 py-4">No books found</p>
              )}
            </div>
          </div>

          {/* Due Date */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="inline h-5 w-5 mr-2" />
              Due Date *
            </label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
              required
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !formData.userId || !formData.bookId}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center"
            >
              <BookMarked className="h-5 w-5 mr-2" />
              {loading ? 'Issuing...' : 'Issue Book'}
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default IssueBook;
