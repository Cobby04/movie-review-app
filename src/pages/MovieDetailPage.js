import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import movieAPI from '../services/movieAPI';
import reviewService from '../services/reviewService';
import ReviewForm from '../components/ReviewForm';

const MovieDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch movie details
        const movieData = await movieAPI.getMovieById(id);
        
        if (movieData.Response === 'True') {
          setMovie(movieData);
          
          // Fetch reviews for this movie
          const movieReviews = await reviewService.getReviewsByMovie(id);
          setReviews(movieReviews);
        } else {
          setError('Movie not found');
        }
      } catch (err) {
        setError('Failed to fetch movie details');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleReviewSubmitted = async () => {
    // Refresh reviews after submission
    const movieReviews = await reviewService.getReviewsByMovie(id);
    setReviews(movieReviews);
    setShowReviewForm(false);
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await reviewService.deleteReview(reviewId);
        // Refresh reviews after deletion
        const updatedReviews = await reviewService.getReviewsByMovie(id);
        setReviews(updatedReviews);
        alert('Review deleted successfully!');
      } catch (error) {
        alert('Failed to delete review');
      }
    }
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/search')}>
          Back to Search
        </button>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      {movie && (
        <>
          {/* Movie Details */}
          <div className="row mb-5">
            <div className="col-md-4">
              <img 
                src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'} 
                className="img-fluid rounded" 
                alt={movie.Title}
              />
            </div>
            
            <div className="col-md-8">
              <h1>{movie.Title} ({movie.Year})</h1>
              <p><strong>Rated:</strong> {movie.Rated}</p>
              <p><strong>Released:</strong> {movie.Released}</p>
              <p><strong>Runtime:</strong> {movie.Runtime}</p>
              <p><strong>Genre:</strong> {movie.Genre}</p>
              <p><strong>Director:</strong> {movie.Director}</p>
              <p><strong>Actors:</strong> {movie.Actors}</p>
              <p><strong>Plot:</strong> {movie.Plot}</p>
              <p><strong>IMDb Rating:</strong> {movie.imdbRating}/10</p>
              
              {/* Action Buttons */}
              <div className="mt-4">
                <button 
                  className="btn btn-primary me-2"
                  onClick={() => setShowReviewForm(!showReviewForm)}
                >
                  {showReviewForm ? 'Cancel Review' : 'Write Review'}
                </button>
                <button 
                  className="btn btn-outline-secondary"
                  onClick={() => navigate('/search')}
                >
                  Back to Search
                </button>
              </div>
            </div>
          </div>

          {/* Review Form */}
          {showReviewForm && (
            <div className="row mb-5">
              <div className="col-md-8 offset-md-2">
                <ReviewForm 
                  movie={movie} 
                  onReviewSubmitted={handleReviewSubmitted}
                />
              </div>
            </div>
          )}

          {/* Reviews Section */}
          <div className="row">
            <div className="col-12">
              <h3>User Reviews ({reviews.length})</h3>
              
              {reviews.length === 0 ? (
                <div className="alert alert-info">
                  No reviews yet. Be the first to review this movie!
                </div>
              ) : (
                reviews.map(review => (
                  <div key={review.id} className="card mb-3">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <h5 className="card-title">
                            {review.userName} 
                            <span className={`badge ${review.rating >= 7 ? 'bg-success' : review.rating >= 5 ? 'bg-warning' : 'bg-danger'} ms-2`}>
                              {review.rating}/10
                            </span>
                          </h5>
                          <p className="card-text">{review.comment}</p>
                          <small className="text-muted">
                            {review.createdAt?.toDate?.() ? 
                              review.createdAt.toDate().toLocaleDateString() : 
                              'Recent'}
                            {review.updatedAt && ' (edited)'}
                          </small>
                        </div>
                        
                        {/* Delete Button - Only show for current user's reviews */}
                        {review.userId === user?.id && (
                          <button 
                            className="btn btn-outline-danger btn-sm ms-3"
                            onClick={() => handleDeleteReview(review.id)}
                            title="Delete this review"
                          >
                            🗑️ Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MovieDetailPage;