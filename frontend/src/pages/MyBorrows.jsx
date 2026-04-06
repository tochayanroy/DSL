import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { borrowService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { BookOpen, Calendar, Clock, AlertCircle, CheckCircle, RefreshCw, Eye, ChevronLeft, ChevronRight, X } from 'lucide-react';
import toast from 'react-hot-toast';

const MyBorrows = () => {
  const navigate = useNavigate();
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, returned, overdue
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBorrows, setTotalBorrows] = useState(0);
  const [selectedBorrow, setSelectedBorrow] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [renewLoading, setRenewLoading] = useState(false);
  const limit = 10;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    fetchBorrows();
  }, [page, filter]);

  const fetchBorrows = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit,
      };

      // Add filter params
      if (filter === 'active') {
        params.status = 'borrowed';
      } else if (filter === 'returned') {
        params.status = 'returned';
      } else if (filter === 'overdue') {
        params.overdue = true;
      }

      const response = await borrowService.getUserBorrows(params);
      setBorrows(response.data.borrows || []);
      setTotalPages(response.data.pages || 1);
      setTotalBorrows(response.data.total || 0);
    } catch (error) {
      toast.error('Error fetching your borrows');
      console.error('Error fetching borrows:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRenewBook = async (borrowId) => {
    setRenewLoading(true);
    try {
      await borrowService.renewBook(borrowId);
      toast.success('Book renewed successfully!');
      fetchBorrows();
      if (showDetailsModal) {
        setShowDetailsModal(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to renew book');
    } finally {
      setRenewLoading(false);
    }
  };

  const openDetailsModal = (borrow) => {
    setSelectedBorrow(borrow);
    setShowDetailsModal(true);
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedBorrow(null);
  };

  const getStatusBadge = (borrow) => {
    if (borrow.returnDate) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircle className="h-3 w-3 mr-1" />
          Returned
        </span>
      );
    }
    
    const dueDate = new Date(borrow.dueDate);
    const today = new Date();
    const isOverdue = dueDate < today;
    
    if (isOverdue) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <AlertCircle className="h-3 w-3 mr-1" />
          Overdue
        </span>
      );
    }
    
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        <Clock className="h-3 w-3 mr-1" />
        Active
      </span>
    );
  };

  const getDaysRemaining = (dueDate) => {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return `${Math.abs(diffDays)} days overdue`;
    } else if (diffDays === 0) {
      return 'Due today';
    } else if (diffDays === 1) {
      return '1 day remaining';
    } else {
      return `${diffDays} days remaining`;
    }
  };

  const canRenew = (borrow) => {
    if (borrow.returnDate) return false;
    const dueDate = new Date(borrow.dueDate);
    const today = new Date();
    return dueDate >= today; // Can only renew if not overdue
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Borrowed Books</h1>
          <p className="text-gray-600 mt-2">Track and manage your borrowed books</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => { setFilter('all'); setPage(1); }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Books
            </button>
            <button
              onClick={() => { setFilter('active'); setPage(1); }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'active'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => { setFilter('returned'); setPage(1); }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'returned'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Returned
            </button>
            <button
              onClick={() => { setFilter('overdue'); setPage(1); }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'overdue'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Overdue
            </button>
          </div>
          
          {/* Results Count */}
          <div className="mt-4 text-sm text-gray-600">
            Showing {borrows.length} of {totalBorrows} borrows
          </div>
        </div>

        {/* Borrows List */}
        {borrows.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No borrows found</h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all' 
                ? "You haven't borrowed any books yet."
                : `No ${filter} borrows found.`}
            </p>
            <button
              onClick={() => navigate('/books')}
              className="btn-primary"
            >
              Browse Books
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {borrows.map((borrow) => (
              <div
                key={borrow._id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    {/* Book Info */}
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0">
                          <BookOpen className="h-12 w-12 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 
                            className="text-xl font-semibold text-gray-900 mb-1 cursor-pointer hover:text-blue-600"
                            onClick={() => navigate(`/books/${borrow.book?._id}`)}
                          >
                            {borrow.book?.title || 'Unknown Book'}
                          </h3>
                          <p className="text-gray-600 mb-2">
                            by {borrow.book?.author || 'Unknown Author'}
                          </p>
                          <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                            <span className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              Borrowed: {new Date(borrow.borrowDate).toLocaleDateString()}
                            </span>
                            <span className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              Due: {new Date(borrow.dueDate).toLocaleDateString()}
                            </span>
                            {borrow.returnDate && (
                              <span className="flex items-center">
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Returned: {new Date(borrow.returnDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          {!borrow.returnDate && (
                            <div className={`mt-2 text-sm font-medium ${
                              getDaysRemaining(borrow.dueDate).includes('overdue')
                                ? 'text-red-600'
                                : getDaysRemaining(borrow.dueDate).includes('today')
                                ? 'text-orange-600'
                                : 'text-green-600'
                            }`}>
                              {getDaysRemaining(borrow.dueDate)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Status & Actions */}
                    <div className="flex flex-col items-end gap-3">
                      {getStatusBadge(borrow)}
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => openDetailsModal(borrow)}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                        >
                          <Eye className="h-4 w-4" />
                          Details
                        </button>
                        
                        {canRenew(borrow) && (
                          <button
                            onClick={() => handleRenewBook(borrow._id)}
                            disabled={renewLoading}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <RefreshCw className="h-4 w-4" />
                            Renew
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Fine Display */}
                  {borrow.fine > 0 && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-800">
                        <span className="font-semibold">Fine:</span> ${borrow.fine.toFixed(2)}
                        {borrow.fineReason && ` - ${borrow.fineReason}`}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex justify-center items-center gap-2">
            <button
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              First
            </button>
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            
            <span className="px-4 py-2 text-gray-700">
              Page {page} of {totalPages}
            </span>
            
            <button
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
              className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
              className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Last
            </button>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedBorrow && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Borrow Details</h2>
                <button
                  onClick={closeDetailsModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Book Information */}
              <div className="space-y-4 mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Book Information</h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <p><span className="font-medium">Title:</span> {selectedBorrow.book?.title}</p>
                    <p><span className="font-medium">Author:</span> {selectedBorrow.book?.author}</p>
                    <p><span className="font-medium">Book ID:</span> {selectedBorrow.book?.firstBookId}</p>
                    {selectedBorrow.book?.category && (
                      <p><span className="font-medium">Category:</span> {selectedBorrow.book.category.name}</p>
                    )}
                  </div>
                </div>

                {/* Borrow Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Borrow Information</h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <p><span className="font-medium">Borrow ID:</span> {selectedBorrow._id}</p>
                    <p><span className="font-medium">Borrowed Date:</span> {new Date(selectedBorrow.borrowDate).toLocaleDateString()}</p>
                    <p><span className="font-medium">Due Date:</span> {new Date(selectedBorrow.dueDate).toLocaleDateString()}</p>
                    {selectedBorrow.returnDate && (
                      <p><span className="font-medium">Return Date:</span> {new Date(selectedBorrow.returnDate).toLocaleDateString()}</p>
                    )}
                    {!selectedBorrow.returnDate && (
                      <p className={`font-medium ${
                        getDaysRemaining(selectedBorrow.dueDate).includes('overdue')
                          ? 'text-red-600'
                          : 'text-green-600'
                      }`}>
                        {getDaysRemaining(selectedBorrow.dueDate)}
                      </p>
                    )}
                    <p><span className="font-medium">Status:</span> {getStatusBadge(selectedBorrow)}</p>
                  </div>
                </div>

                {/* Fine Information */}
                {selectedBorrow.fine > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Fine Information</h3>
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 space-y-2">
                      <p className="text-red-800"><span className="font-medium">Amount:</span> ${selectedBorrow.fine.toFixed(2)}</p>
                      {selectedBorrow.fineReason && (
                        <p className="text-red-800"><span className="font-medium">Reason:</span> {selectedBorrow.fineReason}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={closeDetailsModal}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Close
                </button>
                {canRenew(selectedBorrow) && (
                  <button
                    onClick={() => handleRenewBook(selectedBorrow._id)}
                    disabled={renewLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Renew Book
                  </button>
                )}
                <button
                  onClick={() => {
                    closeDetailsModal();
                    navigate(`/books/${selectedBorrow.book?._id}`);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Book Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default MyBorrows;
