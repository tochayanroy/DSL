import { Link } from 'react-router-dom';
import { BookOpen, Calendar, User as UserIcon } from 'lucide-react';

const BookCard = ({ book, onBorrow, showBorrowButton = false }) => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  return (
    <div className="card overflow-hidden group">
      <div className="relative h-64 overflow-hidden bg-gray-200">
        {book.coverImage ? (
          <img
            src={`${API_URL}/${book.coverImage}`}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-500 to-secondary-500">
            <BookOpen className="h-24 w-24 text-white opacity-50" />
          </div>
        )}
        
        {book.availableCopies === 0 && (
          <div className="absolute top-2 right-2">
            <span className="badge badge-danger">Out of Stock</span>
          </div>
        )}
        
        {book.availableCopies > 0 && book.availableCopies <= 3 && (
          <div className="absolute top-2 right-2">
            <span className="badge badge-warning">Low Stock</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-1">
          {book.title}
        </h3>
        <p className="text-sm text-gray-600 mb-3">by {book.author}</p>

        {book.category && (
          <span className="badge badge-info mb-3">
            {book.category.name || 'Uncategorized'}
          </span>
        )}

        <div className="space-y-2 text-sm text-gray-600 mb-4">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>Published: {book.publishedYear}</span>
          </div>
          <div className="flex items-center space-x-2">
            <BookOpen className="h-4 w-4" />
            <span>Available: {book.availableCopies}/{book.totalCopies}</span>
          </div>
          {book.addedBy && (
            <div className="flex items-center space-x-2">
              <UserIcon className="h-4 w-4" />
              <span className="text-xs">Added by {book.addedBy.name}</span>
            </div>
          )}
        </div>

        <div className="flex space-x-2">
          <Link
            to={`/books/${book._id}`}
            className="flex-1 text-center btn-secondary text-sm py-2"
          >
            View Details
          </Link>
          {showBorrowButton && book.availableCopies > 0 && onBorrow && (
            <button
              onClick={() => onBorrow(book)}
              className="flex-1 btn-primary text-sm py-2"
            >
              Borrow
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookCard;
