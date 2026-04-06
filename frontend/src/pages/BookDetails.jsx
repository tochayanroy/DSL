import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeft, BookOpen, Calendar, User, MapPin, FileText, Download, Edit, Trash2, CheckCircle, XCircle, X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [coverImage, setCoverImage] = useState(null);
  const [coverImagePreview, setCoverImagePreview] = useState(null);
  const [updateLoading, setUpdateLoading] = useState(false);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    category: '',
    description: '',
    totalCopies: '',
    publisher: '',
    publishedYear: '',
    edition: '',
    language: '',
    location: ''
  });

  const isAdmin = user?.role === 'admin' || user?.role === 'librarian';

  useEffect(() => {
    fetchBookDetails();
    if (isAdmin) {
      fetchCategories();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/Category/GetAllCategories');
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchBookDetails = async () => {
    try {
      const response = await bookService.getBookById(id);
      setBook(response.data);
      // Set form data for editing
      setFormData({
        title: response.data.title || '',
        author: response.data.author || '',
        category: response.data.category?._id || '',
        description: response.data.description || '',
        totalCopies: response.data.totalCopies || '',
        publisher: response.data.publisher || '',
        publishedYear: response.data.publishedYear || '',
        edition: response.data.edition || '',
        language: response.data.language || '',
        location: response.data.location || ''
      });
    } catch (error) {
      toast.error('Error fetching book details');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    try {
      const endpoint = book.isActive 
        ? `/Book/deactivateBook/${id}`
        : `/Book/activateBook/${id}`;
      
      await api.put(endpoint);
      toast.success(`Book ${book.isActive ? 'deactivated' : 'activated'} successfully!`);
      setShowStatusModal(false);
      fetchBookDetails();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update book status');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/Book/deleteBookById/${id}`);
      toast.success('Book deleted successfully!');
      setShowDeleteModal(false);
      navigate('/books');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete book');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);

    try {
      const formDataToSend = new FormData();
      
      // Append all form fields
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Append cover image if selected
      if (coverImage) {
        formDataToSend.append('coverImage', coverImage);
      }

      await api.put(`/Book/updateBookById/${id}`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Book updated successfully!');
      setShowUpdateModal(false);
      setCoverImage(null);
      setCoverImagePreview(null);
      fetchBookDetails();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update book');
    } finally {
      setUpdateLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">Book not found</p>
          <button onClick={() => navigate('/books')} className="btn-primary">
            Back to Books
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/books')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Books</span>
        </button>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8">
            {/* Book Cover */}
            <div className="lg:col-span-1">
              <div className="aspect-[3/4] rounded-lg overflow-hidden bg-gray-200">
                {book.coverImage ? (
                  <img
                    src={`${API_URL}/${book.coverImage}`}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-500 to-secondary-500">
                    <BookOpen className="h-32 w-32 text-white opacity-50" />
                  </div>
                )}
              </div>

              {/* Availability Badge */}
              <div className="mt-4">
                {book.availableCopies > 0 ? (
                  <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg text-center font-medium">
                    ✓ Available ({book.availableCopies} copies)
                  </div>
                ) : (
                  <div className="bg-red-100 text-red-800 px-4 py-2 rounded-lg text-center font-medium">
                    ✗ Out of Stock
                  </div>
                )}
              </div>
            </div>

            {/* Book Details */}
            <div className="lg:col-span-2">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{book.title}</h1>
                  <p className="text-xl text-gray-600 mb-4">by {book.author}</p>
                </div>
                
                {/* Admin Controls */}
                {isAdmin && (
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => setShowUpdateModal(true)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-600"
                      title="Update Book"
                    >
                      <Edit className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setShowStatusModal(true)}
                      className={`p-2 rounded-lg border ${
                        book.isActive
                          ? 'text-orange-600 hover:bg-orange-50 border-orange-600'
                          : 'text-green-600 hover:bg-green-50 border-green-600'
                      }`}
                      title={book.isActive ? 'Deactivate Book' : 'Activate Book'}
                    >
                      {book.isActive ? <XCircle className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
                    </button>
                    <button
                      onClick={() => setShowDeleteModal(true)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-red-600"
                      title="Delete Book"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Status Badge */}
              {isAdmin && (
                <div className="mb-4">
                  <span className={`inline-flex items-center px-3 py-1 text-sm font-medium rounded-full ${
                    book.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {book.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              )}

              {book.category && (
                <div className="mb-6">
                  <span className="badge badge-info text-sm">
                    {book.category.name}
                  </span>
                </div>
              )}

              <div className="space-y-4 mb-6">
                <div className="flex items-start space-x-3">
                  <BookOpen className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Book IDs</p>
                    <p className="text-gray-900">
                      {book.firstBookId} / {book.secondBookId}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <User className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Publisher</p>
                    <p className="text-gray-900">{book.publisher}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Published</p>
                    <p className="text-gray-900">
                      {book.publishedYear} - {book.edition} Edition
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <FileText className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Language</p>
                    <p className="text-gray-900">{book.language}</p>
                  </div>
                </div>

                {book.location && (
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="text-gray-900">{book.location}</p>
                    </div>
                  </div>
                )}
              </div>

              {book.description && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-700 leading-relaxed">{book.description}</p>
                </div>
              )}

              {/* PDFs */}
              {(book.pdfs?.pdf1 || book.pdfs?.pdf2) && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Available PDFs</h3>
                  <div className="flex flex-wrap gap-3">
                    {book.pdfs.pdf1 && (
                      <a
                        href={`${API_URL}/${book.pdfs.pdf1}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary flex items-center space-x-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download PDF 1</span>
                      </a>
                    )}
                    {book.pdfs.pdf2 && (
                      <a
                        href={`${API_URL}/${book.pdfs.pdf2}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary flex items-center space-x-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download PDF 2</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-500">Total Copies</p>
                  <p className="text-2xl font-bold text-gray-900">{book.totalCopies}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Available</p>
                  <p className="text-2xl font-bold text-primary-600">{book.availableCopies}</p>
                </div>
              </div>

              {book.addedBy && (
                <div className="mt-6 text-sm text-gray-500">
                  Added by {book.addedBy.name} on {new Date(book.createdAt).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mx-auto mb-4">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
                Delete Book?
              </h2>
              <p className="text-gray-600 text-center mb-6">
                Are you sure you want to delete "{book.title}"? This action cannot be undone.
              </p>

              <div className="flex space-x-4">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Status Change Confirmation Modal */}
        {showStatusModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
              <div className={`flex items-center justify-center w-12 h-12 rounded-full mx-auto mb-4 ${
                book.isActive ? 'bg-orange-100' : 'bg-green-100'
              }`}>
                {book.isActive ? (
                  <XCircle className="h-6 w-6 text-orange-600" />
                ) : (
                  <CheckCircle className="h-6 w-6 text-green-600" />
                )}
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
                {book.isActive ? 'Deactivate' : 'Activate'} Book?
              </h2>
              <p className="text-gray-600 text-center mb-6">
                {book.isActive 
                  ? `Are you sure you want to deactivate "${book.title}"? It will not be available for borrowing.`
                  : `Are you sure you want to activate "${book.title}"? It will be available for borrowing.`
                }
              </p>

              <div className="flex space-x-4">
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleToggleStatus}
                  className={`flex-1 px-4 py-2 text-white rounded-lg ${
                    book.isActive 
                      ? 'bg-orange-600 hover:bg-orange-700'
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                >
                  {book.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Update Book Modal */}
        {showUpdateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full p-6 my-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Update Book</h2>
                <button
                  onClick={() => {
                    setShowUpdateModal(false);
                    setCoverImage(null);
                    setCoverImagePreview(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleUpdate} className="space-y-6">
                {/* Cover Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cover Image
                  </label>
                  <div className="flex items-start space-x-4">
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="block w-full text-sm text-gray-500
                          file:mr-4 file:py-2 file:px-4
                          file:rounded-full file:border-0
                          file:text-sm file:font-semibold
                          file:bg-blue-50 file:text-blue-700
                          hover:file:bg-blue-100"
                      />
                    </div>
                    {(coverImagePreview || book.coverImage) && (
                      <img
                        src={coverImagePreview || `${API_URL}/${book.coverImage}`}
                        alt="Cover preview"
                        className="h-24 w-24 object-cover rounded-lg border"
                      />
                    )}
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Author *
                    </label>
                    <input
                      type="text"
                      name="author"
                      value={formData.author}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a category</option>
                      {categories.map(cat => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Total Copies *
                    </label>
                    <input
                      type="number"
                      name="totalCopies"
                      value={formData.totalCopies}
                      onChange={handleInputChange}
                      required
                      min="1"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Publisher
                    </label>
                    <input
                      type="text"
                      name="publisher"
                      value={formData.publisher}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Published Year
                    </label>
                    <input
                      type="number"
                      name="publishedYear"
                      value={formData.publishedYear}
                      onChange={handleInputChange}
                      min="1000"
                      max={new Date().getFullYear()}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Edition
                    </label>
                    <input
                      type="text"
                      name="edition"
                      value={formData.edition}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Language
                    </label>
                    <input
                      type="text"
                      name="language"
                      value={formData.language}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="e.g., Shelf A-1"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter book description..."
                  />
                </div>

                {/* Submit Buttons */}
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUpdateModal(false);
                      setCoverImage(null);
                      setCoverImagePreview(null);
                    }}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updateLoading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center"
                  >
                    <Upload className="h-5 w-5 mr-2" />
                    {updateLoading ? 'Updating...' : 'Update Book'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default BookDetails;
