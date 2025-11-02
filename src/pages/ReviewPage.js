import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import movieAPI from '../services/movieAPI';
import ReviewForm from '../components/ReviewForm';

const ReviewPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Search for movies
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setError('');
    
    try {
      const result = await movieAPI.searchMovies(searchTerm);
      
      if (result.Response === 'True') {
        setSearchResults(result.Search || []);
      } else {
        setError(result.Error || 'No movies found');
        setSearchResults([]);
      }
    } catch (err) {
      setError('Failed to search movies');
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Select a movie to review
  const handleSelectMovie = async (movie) => {
    try {
      // Get full movie details
      const movieDetails = await movieAPI.getMovieById(movie.imdbID);
      if (movieDetails.Response === 'True') {
        setSelectedMovie(movieDetails);
        setSearchResults([]);
        setSearchTerm('');
      }
    } catch (err) {
      setError('Failed to load movie details');
    }
  };

  // Handle when review is submitted
  const handleReviewSubmitted = () => {
    alert('Review submitted successfully!');
    setSelectedMovie(null);
  };

  return (
    <div className="container mt-5">
      <h1>Write a Movie Review</h1>
      
      {!selectedMovie ? (
        <>
          {/* Search Section */}
          <div className="card mb-4">
            <div className="card-body">
              <h5 className="card-title">Step 1: Find a Movie to Review</h5>
              <form onSubmit={handleSearch}>
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search for a movie..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <button 
                    className="btn btn-primary" 
                    type="submit" 
                    disabled={loading}
                  >
                    {loading ? 'Searching...' : 'Search'}
                  </button>
                </div>
              </form>

              {error && (
                <div className="alert alert-warning mt-3" role="alert">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Search Results</h5>
                <div className="row">
                  {searchResults.map(movie => (
                    <div key={movie.imdbID} className="col-md-6 mb-3">
                      <div className="card">
                        <div className="row g-0">
                          <div className="col-md-4">
                            <img 
                              src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'} 
                              className="img-fluid rounded-start" 
                              alt={movie.Title}
                              style={{ height: '120px', objectFit: 'cover', width: '100%' }}
                            />
                          </div>
                          <div className="col-md-8">
                            <div className="card-body">
                              <h6 className="card-title">{movie.Title}</h6>
                              <p className="card-text small">Year: {movie.Year}</p>
                              <button 
                                className="btn btn-primary btn-sm"
                                onClick={() => handleSelectMovie(movie)}
                              >
                                Review This Movie
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Instructions when no search */}
          {searchResults.length === 0 && !loading && !error && (
            <div className="card">
              <div className="card-body text-center">
                <p className="text-muted">
                  Search for a movie above to write a review, or browse movies from the <a href="/search">Search page</a>.
                </p>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Review Form Section */
        <div className="row">
          <div className="col-md-8 offset-md-2">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4>Writing Review</h4>
              <button 
                className="btn btn-outline-secondary"
                onClick={() => setSelectedMovie(null)}
              >
                Choose Different Movie
              </button>
            </div>
            
            <ReviewForm 
              movie={selectedMovie} 
              onReviewSubmitted={handleReviewSubmitted}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewPage;