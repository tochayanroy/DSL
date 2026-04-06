import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Linkedin, Youtube, Mail, Phone, MapPin, Clock } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-b from-gray-900 to-gray-800 text-white mt-auto">
      {/* Top Section - Logo and Social Links */}
      <div className="border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <img src="/book-icon.png" alt="Library Logo" className="h-14 w-28" />
            </div>

            {/* Divider Line */}
            <div className="hidden md:block flex-1 mx-8">
              <div className="h-px bg-gray-700"></div>
            </div>

            {/* Social Links */}
            <div className="flex items-center space-x-4">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-gray-700 hover:bg-blue-600 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-gray-700 hover:bg-pink-600 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-gray-700 hover:bg-blue-400 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-gray-700 hover:bg-blue-700 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-gray-700 hover:bg-red-600 transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section - Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* INFO Column */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-primary-400">INFO</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-300 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* CONTACT US Column */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-primary-400">CONTACT US</h3>
            <ul className="space-y-3">
              <li className="flex items-center space-x-2 text-gray-300">
                <Phone className="h-4 w-4 text-primary-400" />
                <span>+91 7595929232</span>
              </li>
              <li className="flex items-center space-x-2 text-gray-300">
                <Phone className="h-4 w-4 text-primary-400" />
                <span>+91 8420011218</span>
              </li>
              <li className="flex items-center space-x-2 text-gray-300">
                <Mail className="h-4 w-4 text-primary-400" />
                <a 
                  href="mailto:library@example.com" 
                  className="hover:text-white transition-colors break-all"
                >
                  library@example.com
                </a>
              </li>
            </ul>
          </div>

          {/* LINKS Column */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-primary-400">LINKS</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/gallery" className="text-gray-300 hover:text-white transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/books" className="text-gray-300 hover:text-white transition-colors">
                  All Books
                </Link>
              </li>
              <li>
                <Link to="/categories" className="text-gray-300 hover:text-white transition-colors">
                  Categories
                </Link>
              </li>
            </ul>
          </div>

          {/* FIND US Column */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-primary-400">FIND US</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2 text-gray-300">
                <MapPin className="h-4 w-4 text-primary-400 mt-1 flex-shrink-0" />
                <span>
                  11 Nepal Chandra Chatterjee Street, Ariadaha, Kolkata - 700057
                </span>
              </li>
              <li className="flex items-start space-x-2 text-gray-300">
                <Clock className="h-4 w-4 text-primary-400 mt-1 flex-shrink-0" />
                <div>
                  <p>Sunday: 09:30 AM - 12:30 PM</p>
                  <p>Sat & Tues: 07:30 PM - 09:30 PM</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 pt-8 border-t border-gray-700 text-center text-gray-400">
          <p>© {new Date().getFullYear()} Library Management System. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
