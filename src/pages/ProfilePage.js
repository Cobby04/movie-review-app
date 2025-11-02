import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import reviewService from '../services/reviewService';
import { Link } from 'react-router-dom';

const ProfilePage = () => {
  const { user } = useUser();
  const [userReviews, setUserReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('reviews');

  useEffect(() => {
    const fetchUserReviews = async () => {
      if (!user) {
        console.log('❌ No user found, cannot fetch reviews');
        return;
      }
      
      try {
        console.log('🔍 Fetching reviews for user:', user.id, user.name);
        const reviews = await reviewService.getUserReviews(user.id);
        console.log('📝 Reviews found:', reviews.length, reviews);
        setUserReviews(reviews);
      } catch (error) {
        console.error('❌ Error fetching user reviews:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserReviews();
  }, [user]);

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await reviewService.deleteReview(reviewId);
        setUserReviews(prev => prev.filter(review => review.id !== reviewId));
        alert('Review deleted successfully!');
      } catch (error) {
        alert('Failed to delete review');
      }
    }
  };

  const getJoinDate = () => {
    if (!user?.joinDate) return 'Recently';
    return new Date(user.joinDate).toLocaleDateString();
  };

  // Calculate statistics
  const totalReviews = userReviews.length;
  const averageRating = totalReviews > 0 
    ? (userReviews.reduce((acc, review) => acc + parseInt(review.rating), 0) / totalReviews).toFixed(1)
    : 0;
  const highestRated = totalReviews > 0 
    ? Math.max(...userReviews.map(r => parseInt(r.rating)))
    : 0;

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading your reviews...</p>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      {/* User Profile Header */}
      <div className="row mb-5">
        <div className="col-md-12">
          <div className="card">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-2 text-center">
                  <div 
                    className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{ width: '80px', height: '80px' }}
                  >
                    <span className="text-white fw-bold fs-4">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                </div>
                <div className="col-md-10">
                  <h1 className="card-title">{user?.name || 'Movie Lover'}</h1>
                  <p className="card-text text-muted">
                    <strong>Member since:</strong> {getJoinDate()} | 
                    <strong> Reviews:</strong> {totalReviews} |
                    <strong> User ID:</strong> {user?.id?.substring(0, 8)}...
                  </p>
                  <p className="card-text">
                    <small>Debug: Full User ID - {user?.id}</small>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            My Reviews ({totalReviews})
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            Statistics
          </button>
        </li>
      </ul>

      {/* Reviews Tab */}
      {activeTab === 'reviews' && (
        <div className="row">
          <div className="col-12">
            {userReviews.length === 0 ? (
              <div className="alert alert-info text-center">
                <h4>No Reviews Yet</h4>
                <p>You haven't written any reviews yet. Start sharing your movie opinions!</p>
                <p className="text-muted small">
                  Debug: User ID is {user?.id} - Make sure this matches when writing reviews
                </p>
                <Link to="/review" className="btn btn-primary">
                  Write Your First Review
                </Link>
              </div>
            ) : (
              userReviews.map(review => (
                <div key={review.id} className="card mb-4">
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-2">
                        <img 
                          src={review.moviePoster !== 'N/A' ? review.moviePoster : 'https://via.placeholder.com/300x450?text=No+Poster'} 
                          className="img-fluid rounded" 
                          alt={review.movieTitle}
                          style={{ maxHeight: '150px', objectFit: 'cover' }}
                        />
                      </div>
                      <div className="col-md-8">
                        <h5 className="card-title">
                          <Link to={`/movie/${review.movieId}`} className="text-decoration-none">
                            {review.movieTitle} ({review.movieYear})
                          </Link>
                          <span className={`badge ${review.rating >= 7 ? 'bg-success' : review.rating >= 5 ? 'bg-warning' : 'bg-danger'} ms-2`}>
                            {review.rating}/10
                          </span>
                        </h5>
                        <p className="card-text">{review.comment}</p>
                        <small className="text-muted">
                          Reviewed on: {review.createdAt?.toDate?.() ? 
                            review.createdAt.toDate().toLocaleDateString() : 
                            'Recent'}
                          {review.updatedAt && ' (edited)'}
                        </small>
                        <br />
                        <small className="text-muted">
                          Review ID: {review.id} | Movie ID: {review.movieId}
                        </small>
                      </div>
                      <div className="col-md-2 text-end">
                        <button 
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteReview(review.id)}
                          title="Delete this review"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Statistics Tab */}
      {activeTab === 'stats' && (
        <div className="row">
          <div className="col-md-6">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Review Statistics</h5>
                <ul className="list-group list-group-flush">
                  <li className="list-group-item d-flex justify-content-between align-items-center">
                    Total Reviews
                    <span className="badge bg-primary rounded-pill">{totalReviews}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between align-items-center">
                    Average Rating Given
                    <span className="badge bg-success rounded-pill">
                      {averageRating}/10
                    </span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between align-items-center">
                    Highest Rated Movie
                    <span className="badge bg-warning rounded-pill">
                      {highestRated > 0 ? highestRated + '/10' : 'N/A'}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Quick Actions</h5>
                <div className="d-grid gap-2">
                  <Link to="/review" className="btn btn-primary">
                    Write New Review
                  </Link>
                  <Link to="/search" className="btn btn-outline-secondary">
                    Browse Movies
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;