import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Library, Image, Users, BookMarked, TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { galleryService } from '../services/api';
import Footer from '../components/Footer';

const Home = () => {
  const { user } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [galleryImages, setGalleryImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchGalleryImages();
  }, []);

  const fetchGalleryImages = async () => {
    try {
      const response = await galleryService.getGalleries();
      const allImages = [];
      if (response.data.galleries) {
        response.data.galleries.forEach(gallery => {
          if (gallery.imageList && gallery.imageList.length > 0) {
            gallery.imageList.slice(0, 3).forEach(img => {
              allImages.push({
                url: `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${img.imageUrl}`,
                category: gallery.category,
                title: `${gallery.category} Collection`,
                description: `Explore our amazing collection of ${gallery.category.toLowerCase()} books and resources`
              });
            });
          }
        });
      }
      setGalleryImages(allImages.slice(0, 6)); // Limit to 6 images
    } catch (error) {
      console.error('Error fetching gallery images:', error);
      // Fallback images if API fails
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      setGalleryImages([
        {
          url: `${baseUrl}/uploads/gallery/galleryImages-1763784566639-484426582.png`,
          category: 'Library Events',
          title: 'Library Events',
          description: 'Join us for exciting events, book readings, and community gatherings'
        },
        {
          url: `${baseUrl}/uploads/gallery/galleryImages-1763985467349-850137733.jpg`,
          category: 'Reading Spaces',
          title: 'Reading Spaces',
          description: 'Comfortable and quiet spaces designed for focused reading and study'
        },
        {
          url: `${baseUrl}/uploads/gallery/galleryImages-1763985467354-974445629.jpg`,
          category: 'Book Collection',
          title: 'Book Collection',
          description: 'Browse through thousands of books across all genres and categories'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % galleryImages.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  useEffect(() => {
    if (galleryImages.length > 0) {
      const interval = setInterval(nextSlide, 5000);
      return () => clearInterval(interval);
    }
  }, [galleryImages.length]);

  const allFeatures = [
    {
      icon: <Library className="h-12 w-12 text-primary-600" />,
      title: 'Browse Books',
      description: 'Explore our vast collection of books across various categories',
      link: '/books',
    },
    {
      icon: <BookMarked className="h-12 w-12 text-secondary-600" />,
      title: 'My Borrows',
      description: 'Track your borrowed books and due dates',
      link: '/my-borrows',
      requiresAuth: true,
    },
    {
      icon: <Image className="h-12 w-12 text-green-600" />,
      title: 'Gallery',
      description: 'View library events and facility images',
      link: '/gallery',
    },
  ];

  // Filter features based on authentication
  const features = user 
    ? allFeatures 
    : allFeatures.filter(feature => !feature.requiresAuth);

  return (
    <div>
      <div className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Welcome to Our Library
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100">
              Discover, borrow, and enjoy thousands of books
            </p>
            {user && (
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 inline-block">
                <p className="text-lg">
                  Hello, <span className="font-semibold">{user.name}</span>!
                </p>
                <p className="text-sm text-primary-100">
                  Member ID: {user.membershipId}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Image Carousel Section */}
      <section className="py-16 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Discover Our Library</h2>
            <p className="text-lg text-gray-600">Explore our facilities, events, and collections</p>
          </div>

          {loading ? (
            <div className="h-96 flex items-center justify-center bg-gray-100 rounded-2xl">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent"></div>
            </div>
          ) : galleryImages.length > 0 ? (
            <div className="relative group">
              {/* Carousel Container */}
              <div className="relative h-96 md:h-[500px] rounded-2xl overflow-hidden shadow-2xl">
                {galleryImages.map((image, index) => (
                  <div
                    key={index}
                    className={`absolute inset-0 transition-opacity duration-700 ${
                      index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={image.title}
                      className="w-full h-full object-cover"
                    />
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
                    
                    {/* Content Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 text-white">
                      <div className="max-w-3xl">
                        <span className="inline-block px-4 py-1 bg-primary-600/90 rounded-full text-sm font-semibold mb-4">
                          {image.category}
                        </span>
                        <h3 className="text-3xl md:text-4xl font-bold mb-3">
                          {image.title}
                        </h3>
                        <p className="text-lg md:text-xl text-gray-200">
                          {image.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Navigation Buttons */}
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg transition-all opacity-0 group-hover:opacity-100 hover:scale-110 z-20"
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-6 w-6 text-gray-900" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg transition-all opacity-0 group-hover:opacity-100 hover:scale-110 z-20"
                aria-label="Next slide"
              >
                <ChevronRight className="h-6 w-6 text-gray-900" />
              </button>

              {/* Dots Indicator */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
                {galleryImages.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === currentSlide
                        ? 'bg-white w-8'
                        : 'bg-white/50 hover:bg-white/75'
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="h-96 flex items-center justify-center bg-gray-100 rounded-2xl">
              <p className="text-gray-500 text-lg">No gallery images available</p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Library Features
            </h2>
            <p className="text-lg text-gray-600">
              Everything you need for your reading journey
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Link
                key={index}
                to={feature.link}
                className="card p-8 hover:scale-105 transition-transform duration-300 animate-slide-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex justify-center mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3 text-center">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-center">{feature.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary-50 to-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Ready to Start Reading?
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Browse our collection and find your next favorite book today
          </p>
          <Link to="/books" className="btn-primary text-lg px-8 py-4 inline-block">
            Explore Books
          </Link>
        </div>
      </section>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Home;
