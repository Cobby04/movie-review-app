import axios from 'axios';

const API_KEY = 'bd842c21'; // Replace with your actual key
const BASE_URL = 'http://www.omdbapi.com/';

const movieAPI = {
  // Search movies by title
  searchMovies: async (searchTerm, page = 1) => {
    try {
      const response = await axios.get(BASE_URL, {
        params: {
          apikey: API_KEY,
          s: searchTerm,
          page: page,
          type: 'movie'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching movies:', error);
      return { Search: [], totalResults: 0 };
    }
  },

  // Get movie details by ID
  getMovieById: async (imdbID) => {
    try {
      const response = await axios.get(BASE_URL, {
        params: {
          apikey: API_KEY,
          i: imdbID,
          plot: 'short'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching movie details:', error);
      return {};
    }
  }
};

export default movieAPI;