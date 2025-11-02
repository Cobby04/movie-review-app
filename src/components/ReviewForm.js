import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import reviewService from '../services/reviewService';

const ReviewForm = ({ movie, onReviewSubmitted, existingReview }) => {
  const { user } = useUser();
  const [formData, setFormData] = useState({
    rating: existingReview?.rating || 5,
    comment: existingReview?.comment || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Safety check for user
    if (!user) {
      setError('Please wait for user information to load');
      console.log('❌ No user found when submitting review');
      return;
    }
    
    if (!formData.comment.trim()) {
      setError('Please write a review comment');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('👤 Current user when submitting:', user);
      console.log('🎬 Movie being reviewed:', movie?.Title, movie?.imdbID);
      
      const reviewData = {
        ...formData,
        movieId: movie.imdbID,
        movieTitle: movie.Title,
        movieYear: movie.Year,
        moviePoster: movie.Poster,
        userId: user.id,
        userName: user.name || 'Anonymous User',
        userEmail: user.email || ''
      };

      console.log('📝 Review data being saved:', reviewData);

      let result;
      if (existingReview) {
        console.log('🔄 Updating existing review:', existingReview.id);
        result = await reviewService.updateReview(existingReview.id, reviewData);
      } else {
        console.log('🆕 Creating new review');
        result = await reviewService.createReview(reviewData);
      }

      console.log('✅ Review saved successfully:', result);

      setFormData({
        rating: 5,
        comment: '',
      });

      if (onReviewSubmitted) {
        onReviewSubmitted();
      }

      alert(existingReview ? 'Review updated successfully!' : 'Review submitted successfully!');
      
    } catch (err) {
      console.error('❌ Review submission error:', err);
      setError('Failed to submit review. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="card">
      <div className="card-body">
        <h5 className="card-title">
          {existingReview ? 'Edit Your Review' : `Write a Review for ${movie?.Title}`}
        </h5>
        <p className="text-muted">
          Posting as: <strong>{user?.name || 'Loading...'}</strong>
          {user && <small className="ms-2">(ID: {user.id.substring(0, 8)}...)</small>}
        </p>
        
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Rating Stars */}
          <div className="mb-3">
            <label className="form-label">Rating (1-10)</label>
            <div>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(star => (
                <div key={star} className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="rating"
                    id={`rating-${star}`}
                    value={star}
                    checked={parseInt(formData.rating) === star}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  <label className="form-check-label" htmlFor={`rating-${star}`}>
                    {star}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Comment Textarea */}
          <div className="mb-3">
            <label className="form-label">Your Review</label>
            <textarea
              className="form-control"
              name="comment"
              rows="4"
              value={formData.comment}
              onChange={handleChange}
              placeholder="Share your thoughts about this movie..."
              required
              disabled={loading}
            ></textarea>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading || !user}
          >
            {loading ? 'Submitting...' : (existingReview ? 'Update Review' : 'Submit Review')}
          </button>
          
          {!user && (
            <div className="alert alert-warning mt-3">
              User information is loading... Please wait
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ReviewForm;