import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';

const Header = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const [isOpen, setIsOpen] = useState(false); // ✅ state to toggle menu

  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link 
            to="/" 
            className="text-2xl font-bold text-primary-600 hover:text-primary-700 transition-colors"
          >
            Blog Platform
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden md:flex space-x-6 items-center">
            <Link to="/" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">
              Home
            </Link>
            <Link to="/add" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">
              New Post
            </Link>
            {!user ? (
              <>
                <Link to="/login" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">Login</Link>
                <Link to="/signup" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">Sign up</Link>
              </>
            ) : (
              <>
                <span className="text-sm text-gray-600">{user.name}</span>
                <button 
                  onClick={() => dispatch(logout())} 
                  className="btn-secondary py-1 px-3"
                >
                  Logout
                </button>
              </>
            )}
          </nav>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button 
              onClick={() => setIsOpen(!isOpen)} // ✅ toggle state
              className="text-gray-700 hover:text-primary-600 focus:outline-none"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isOpen ? (
                  // Close icon
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  // Hamburger icon
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile nav menu (toggleable) */}
        {isOpen && (
          <div className="md:hidden pb-4">
            <nav className="flex flex-col space-y-2">
              <Link to="/" className="text-gray-700 hover:text-primary-600 transition-colors font-medium py-2">
                Home
              </Link>
              <Link to="/add" className="text-gray-700 hover:text-primary-600 transition-colors font-medium py-2">
                New Post
              </Link>
              {!user ? (
                <>
                  <Link to="/login" className="text-gray-700 hover:text-primary-600 transition-colors font-medium py-2">
                    Login
                  </Link>
                  <Link to="/signup" className="text-gray-700 hover:text-primary-600 transition-colors font-medium py-2">
                    Sign up
                  </Link>
                </>
              ) : (
                <>
                  <span className="text-sm text-gray-600 py-2">{user.email}</span>
                  <button 
                    onClick={() => dispatch(logout())} 
                    className="btn-secondary py-2 px-4"
                  >
                    Logout
                  </button>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
