import React, { useState } from 'react';
import movieAPI from '../services/movieAPI';

const MovieSearchPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setError('');
    
    try {
      const result = await movieAPI.searchMovies(searchTerm);
      
      if (result.Response === 'True') {
        setMovies(result.Search || []);
      } else {
        setError(result.Error || 'No movies found');
        setMovies([]);
      }
    } catch (err) {
      setError('Failed to search movies');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h1>Search Movies</h1>
      
      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-4">
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Search for movies..."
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

      {/* Error Message */}
      {error && (
        <div className="alert alert-warning" role="alert">
          {error}
        </div>
      )}

      {/* Movies Grid */}
      <div className="row">
        {movies.map(movie => (
          <div key={movie.imdbID} className="col-md-4 mb-4">
            <div className="card h-100">
              <img 
                src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'} 
                className="card-img-top" 
                alt={movie.Title}
                style={{ height: '300px', objectFit: 'cover' }}
              />
              <div className="card-body">
                <h5 className="card-title">{movie.Title}</h5>
                <p className="card-text">Year: {movie.Year}</p>
                <p className="card-text">Type: {movie.Type}</p>
                <button 
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => window.location.href = `/movie/${movie.imdbID}`}
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {movies.length === 0 && !loading && !error && searchTerm && (
        <div className="text-center mt-4">
          <p>No movies found. Try a different search term.</p>
        </div>
      )}
    </div>
  );
};

export default MovieSearchPage;