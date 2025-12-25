import axios from 'axios';

const GOOGLE_BOOKS_API_URL = 'https://www.googleapis.com/books/v1/volumes';

export const searchBooksByTitle = async (query) => {
  try {
    const response = await axios.get(
      `${GOOGLE_BOOKS_API_URL}?q=${encodeURIComponent(query)}&maxResults=20`
    );
    return response.data.items || [];
  } catch (error) {
    console.error('Error searching books:', error);
    throw error;
  }
};

export const getBookByIsbn = async (isbn) => {
  try {
    const response = await axios.get(`${GOOGLE_BOOKS_API_URL}?q=isbn:${isbn}`);
    return response.data.items?.[0] || null;
  } catch (error) {
    console.error('Error getting book by ISBN:', error);
    throw error;
  }
};
