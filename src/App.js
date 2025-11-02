import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { UserProvider, useUser } from './context/UserContext';
import HomePage from './pages/HomePage';
import MovieSearchPage from './pages/MovieSearchPage';
import MovieDetailPage from './pages/MovieDetailPage';
import ReviewPage from './pages/ReviewPage';
import ProfilePage from './pages/ProfilePage';
import AuthModal from './components/AuthModal';
import authService from './services/authService';
import './styles/MovieBox.css';

// Navigation Component with Auth
const Navigation = () => {
  const { user, logout } = useUser();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark moviebox-navbar fixed-top">
        <div className="container">
          <Link className="navbar-brand" to="/">🎬 MOVIEBOX</Link>
          
          <button 
            className="navbar-toggler" 
            type="button" 
            data-bs-toggle="collapse" 
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="collapse navbar-collapse" id="navbarNav">
            <div className="navbar-nav ms-auto">
              <Link className="nav-link" to="/">Home</Link>
              <Link className="nav-link" to="/search">Movies</Link>
              
              {user ? (
                <>
                  <Link className="nav-link" to="/review">Write Review</Link>
                  <Link className="nav-link" to="/profile">Profile</Link>
                  <div className="nav-item dropdown">
                    <a 
                      className="nav-link dropdown-toggle" 
                      href="#" 
                      role="button" 
                      data-bs-toggle="dropdown" 
                      aria-expanded="false"
                    >
                      👋 {user.name}
                    </a>
                    <ul className="dropdown-menu">
                      <li><Link className="dropdown-item" to="/profile">My Profile</Link></li>
                      <li><Link className="dropdown-item" to="/review">Write Review</Link></li>
                      <li><hr className="dropdown-divider" /></li>
                      <li>
                        <button 
                          className="dropdown-item text-danger" 
                          onClick={handleLogout}
                        >
                          Logout
                        </button>
                      </li>
                    </ul>
                  </div>
                </>
              ) : (
                <>
                  <Link className="nav-link" to="/review">Review</Link>
                  <Link className="nav-link" to="/profile">Profile</Link>
                  <button 
                    className="btn btn-outline-light ms-2"
                    onClick={() => setShowAuthModal(true)}
                  >
                    Login
                  </button>
                  <button 
                    className="btn btn-danger ms-2"
                    onClick={() => setShowAuthModal(true)}
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <AuthModal 
        show={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
    </>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <div className="container mt-5 text-center" style={{ paddingTop: '100px' }}>
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2 text-white">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mt-5 text-center" style={{ paddingTop: '100px' }}>
        <div className="card movie-card">
          <div className="card-body py-5">
            <h3 className="text-warning">🔒 Authentication Required</h3>
            <p className="text-muted mt-3">
              Please login to access this page and start sharing your movie reviews!
            </p>
            <div className="mt-4">
              <button 
                className="btn btn-primary me-3"
                onClick={() => window.location.reload()} // This will trigger the auth modal via Navigation
              >
                Login Now
              </button>
              <Link to="/" className="btn btn-outline-secondary">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

// Main App Component
function App() {
  return (
    <UserProvider>
      <div className="moviebox-container">
        <Router>
          <Navigation />
          
          {/* Main Content */}
          <div style={{ paddingTop: '80px', minHeight: 'calc(100vh - 200px)' }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/search" element={<MovieSearchPage />} />
              <Route path="/movie/:id" element={<MovieDetailPage />} />
              <Route 
                path="/review" 
                element={
                  <ProtectedRoute>
                    <ReviewPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </div>

          {/* Footer */}
          <footer className="moviebox-footer">
            <div className="container">
              <div className="row">
                <div className="col-md-4 footer-section">
                  <h5>MOVIEBOX</h5>
                  <ul>
                    <li><a href="/">Home</a></li>
                    <li><a href="/search">TV Shows</a></li>
                    <li><a href="/search">Movies</a></li>
                    <li><a href="/review">Write Review</a></li>
                  </ul>
                </div>
                <div className="col-md-4 footer-section">
                  <h5>CATEGORIES</h5>
                  <ul>
                    <li><a href="/search?genre=action">Action</a></li>
                    <li><a href="/search?genre=drama">Drama</a></li>
                    <li><a href="/search?genre=comedy">Comedy</a></li>
                    <li><a href="/search?genre=horror">Horror</a></li>
                    <li><a href="/search?genre=sci-fi">Sci-Fi</a></li>
                  </ul>
                </div>
                <div className="col-md-4 footer-section">
                  <h5>CONTACT</h5>
                  <div className="contact-info">
                    <p><strong>MovieBox App</strong></p>
                    <p>moviebox@reviews.com</p>
                    <p>Always Find Us 💺️</p>
                  </div>
                </div>
              </div>
              <div className="text-center mt-4">
                <p className="text-muted">&copy; 2024 MovieBox. All rights reserved.</p>
              </div>
            </div>
          </footer>
        </Router>
      </div>
    </UserProvider>
  );
}

export default App;