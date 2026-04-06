import { useState, useEffect } from "react";
import { galleryService } from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  Image as ImageIcon,
  X,
  ZoomIn,
  Trash2,
  Upload,
  Plus,
} from "lucide-react";
import LoadingSpinner from "../components/LoadingSpinner";
import Footer from "../components/Footer";
import Modal from "../components/Modal";
import toast from "react-hot-toast";

const Gallery = () => {
  const { user } = useAuth();
  const [galleries, setGalleries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [imageToDelete, setImageToDelete] = useState(null);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const isAdmin = user && (user.role === "admin" || user.role === "librarian");

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchGalleries();
  }, []);

  const fetchGalleries = async () => {
    try {
      setLoading(true);
      const response = await galleryService.getAllGalleries({ limit: 100 });
      setGalleries(response.data.galleries || []);
    } catch (error) {
      toast.error("Error fetching galleries");
      setGalleries([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    try {
      await galleryService.deleteImage(imageId);
      toast.success("Image deleted successfully");
      setShowDeleteModal(false);
      setImageToDelete(null);
      fetchGalleries();
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to delete image");
    }
  };

  const handleDeleteCategory = async (category) => {
    if (
      !window.confirm(
        `Are you sure you want to delete the entire "${category}" category?`,
      )
    ) {
      return;
    }
    try {
      await galleryService.deleteCategory(category);
      toast.success("Category deleted successfully");
      fetchGalleries();
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to delete category");
    }
  };

  const confirmDeleteImage = (imageId, imageName) => {
    setImageToDelete({ imageId, imageName });
    setShowDeleteModal(true);
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white">
      <div>
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <ImageIcon className="h-16 w-16 mx-auto mb-4" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Gallery</h1>
            <p className="text-xl text-primary-100">
              Explore our library events and facilities
            </p>

            {isAdmin && (
              <div className="mt-6">
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="btn-primary inline-flex items-center space-x-2"
                >
                  <Plus className="h-5 w-5" />
                  <span>Upload Images</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gallery Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {galleries.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-16 text-center">
            <ImageIcon className="h-20 w-20 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
              No Images Yet
            </h2>
            <p className="text-gray-500">
              Gallery images will appear here once uploaded
            </p>
          </div>
        ) : (
          <div className="space-y-16">
            {galleries.map((gallery) => (
              <div key={gallery._id} className="animate-fade-in">
                {/* Category Header */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-3xl font-bold text-gray-900 capitalize">
                      {gallery.category}
                    </h2>
                    <div className="flex items-center space-x-3">
                      <span className="px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-semibold">
                        {gallery.imageList?.length || 0}{" "}
                        {gallery.imageList?.length === 1 ? "Image" : "Images"}
                      </span>
                      {isAdmin && (
                        <button
                          onClick={() => handleDeleteCategory(gallery.category)}
                          className="px-4 py-2 bg-red-100 text-red-700 rounded-full text-sm font-semibold hover:bg-red-200 transition-colors inline-flex items-center space-x-1"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Delete Category</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="h-1 w-20 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-full"></div>
                </div>

                {/* Image Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {gallery.imageList?.map((image, index) => (
                    <div
                      key={image._id || index}
                      className="group relative aspect-square rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 bg-gray-100"
                    >
                      {/* Image */}
                      <img
                        src={`${API_URL}${image.imageUrl}`}
                        alt={`${gallery.category} ${index + 1}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 cursor-pointer"
                        loading="lazy"
                        onClick={() =>
                          setSelectedImage(`${API_URL}${image.imageUrl}`)
                        }
                      />

                      {/* Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <p className="text-white text-sm font-medium">
                            {gallery.category} #{index + 1}
                          </p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="absolute top-3 right-3 flex space-x-2">
                        <div
                          className="bg-white/90 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer hover:bg-white"
                          onClick={() =>
                            setSelectedImage(`${API_URL}${image.imageUrl}`)
                          }
                        >
                          <ZoomIn className="h-5 w-5 text-gray-700" />
                        </div>
                        {isAdmin && (
                          <div
                            className="bg-red-500/90 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer hover:bg-red-600"
                            onClick={(e) => {
                              e.stopPropagation();
                              confirmDeleteImage(
                                image._id,
                                `${gallery.category} #${index + 1}`,
                              );
                            }}
                          >
                            <Trash2 className="h-5 w-5 text-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  )) || []}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
          onClick={() => setSelectedImage(null)}
        >
          {/* Close Button */}
          <button
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-colors"
            onClick={() => setSelectedImage(null)}
          >
            <X className="h-6 w-6" />
          </button>

          {/* Image */}
          <div className="relative max-w-7xl max-h-full">
            <img
              src={selectedImage}
              alt="Gallery"
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* Instructions */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white/70 text-sm">
            Click outside to close
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && imageToDelete && (
        <Modal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setImageToDelete(null);
          }}
          title="Delete Image"
          icon={<Trash2 className="h-6 w-6 text-red-600" />}
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{imageToDelete.imageName}</span>?
              This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setImageToDelete(null);
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteImage(imageToDelete.imageId)}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete Image
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <Modal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          title="Upload Images to Gallery"
          icon={<Upload className="h-6 w-6 text-primary-600" />}
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Please use the{" "}
              <a
                href="/admin/gallery"
                className="text-primary-600 hover:underline font-semibold"
              >
                Admin Gallery Management
              </a>{" "}
              page to upload images.
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => setShowUploadModal(false)}
                className="btn-primary"
              >
                Got it
              </button>
            </div>
          </div>
        </Modal>
      )}
      </div>

      <Footer />
    </div>
  );
};

export default Gallery;
