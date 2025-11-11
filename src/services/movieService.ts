import axios from 'axios';
import type { Movie } from '../types/movie';
import { API_BASE_URL, API_TOKEN } from '../constants';
interface FetchMoviesResponse {
  results: Movie[];
  total_pages: number;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Authorization: `Bearer ${API_TOKEN}`,
  },
});

export const fetchMovies = async (
  query: string,
  page: number
): Promise<FetchMoviesResponse> => {
  try {
    const { data } = await api.get<FetchMoviesResponse>('search/movie', {
      params: {
        query,
        page,
      },
    });

    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.status_message || 'Failed to fetch movies'
      );
    }
    throw new Error('Unexpected error while fetching movies');
  }
};