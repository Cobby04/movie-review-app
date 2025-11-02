import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import movieAPI from '../services/movieAPI';

const HomePage = () => {
  const [featuredMovies, setFeaturedMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [heroMovie, setHeroMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        // Get a popular movie for hero background
        const heroResult = await movieAPI.searchMovies('avatar');
        if (heroResult.Response === 'True' && heroResult.Search.length > 0) {
          const heroMovieData = await movieAPI.getMovieById(heroResult.Search[0].imdbID);
          setHeroMovie(heroMovieData);
        }

        // Featured movies (popular ones)
        const featuredResult = await movieAPI.searchMovies('avengers');
        if (featuredResult.Response === 'True') {
          setFeaturedMovies(featuredResult.Search.slice(0, 6));
        }

        // Trending movies (different search)
        const trendingResult = await movieAPI.searchMovies('spider');
        if (trendingResult.Response === 'True') {
          setTrendingMovies(trendingResult.Search.slice(0, 8));
        }
      } catch (error) {
        console.error('Error fetching movies:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  // Hero section style with dynamic background
  const heroStyle = heroMovie && heroMovie.Poster !== 'N/A' 
    ? {
        background: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.5)), 
                    url(${heroMovie.Poster})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }
    : {
        background: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.5)), 
                    url('https://images.unsplash.com/photo-1489599809505-7c6d0b06bae1?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      };

  return (
    <div>
      {/* Hero Section with Dynamic Background */}
      <div className="hero-section" style={heroStyle}>
        <div className="hero-content">
          {heroMovie ? (
            <>
              <h1 className="hero-title">{heroMovie.Title}</h1>
              <p className="hero-description">
                {heroMovie.Year} • {heroMovie.Genre} • {heroMovie.Runtime}
              </p>
              <p className="hero-plot" style={{ fontSize: '1.1rem', color: '#d2d2d2', maxWidth: '600px' }}>
                {heroMovie.Plot}
              </p>
              <div className="mt-4">
                <Link to={`/movie/${heroMovie.imdbID}`} className="btn hero-button me-3">
                  🎬 Watch Now
                </Link>
                <Link to="/search" className="btn btn-outline-light">
                  🔍 Explore More
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="hero-title">Unlimited Movies, TV Shows, and More.</h1>
              <p className="hero-description">
                Watch anywhere. Share your reviews. Discover new favorites. 
                Join thousands of movie lovers sharing their experiences.
              </p>
              <div className="mt-4">
                <Link to="/search" className="btn hero-button me-3">
                  Explore Movies
                </Link>
                <Link to="/review" className="btn btn-outline-light">
                  Write Review
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Featured Movies Section */}
      <div className="container mt-5">
        <div className="section-header">
          <h2 className="section-title">Featured Movies</h2>
          <Link to="/search" className="view-more">View All →</Link>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <div className="row">
            {featuredMovies.map(movie => (
              <div key={movie.imdbID} className="col-lg-4 col-md-6 mb-4">
                <div className="card movie-card h-100">
                  <img 
                    src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450/2a2a2a/ffffff?text=No+Poster'} 
                    className="card-img-top" 
                    alt={movie.Title}
                    style={{ height: '400px', objectFit: 'cover' }}
                  />
                  <div className="card-body movie-card-body">
                    <h5 className="movie-card-title">{movie.Title}</h5>
                    <p className="movie-card-text">Year: {movie.Year} | Type: {movie.Type}</p>
                    <div className="d-flex justify-content-between align-items-center">
                      <Link 
                        to={`/movie/${movie.imdbID}`} 
                        className="btn btn-primary btn-sm"
                      >
                        View Details
                      </Link>
                      <span className="badge bg-warning text-dark">Featured</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Trending Now Section */}
      <div className="trending-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Trending Now</h2>
            <Link to="/search" className="view-more">More →</Link>
          </div>

          {!loading && (
            <div className="trending-movies">
              {trendingMovies.map(movie => (
                <div key={movie.imdbID} className="flex-shrink-0" style={{ width: '200px' }}>
                  <div className="card movie-card h-100">
                    <img 
                      src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/200x300/2a2a2a/ffffff?text=No+Poster'} 
                      className="card-img-top" 
                      alt={movie.Title}
                      style={{ height: '300px', objectFit: 'cover' }}
                    />
                    <div className="card-body movie-card-body">
                      <h6 className="movie-card-title">{movie.Title}</h6>
                      <p className="movie-card-text small">{movie.Year}</p>
                      <Link 
                        to={`/movie/${movie.imdbID}`} 
                        className="btn btn-outline-primary btn-sm w-100"
                      >
                        Watch
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Call to Action */}
      <div className="container my-5">
        <div className="search-container text-center">
          <h3>Search Movies & TV Shows</h3>
          <p className="text-muted mb-4">Find your next favorite movie and share your thoughts with the community</p>
          <Link to="/search" className="btn hero-button">
            Start Searching
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;