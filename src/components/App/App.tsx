import toast, { Toaster } from 'react-hot-toast';
import SearchBar from '../SearchBar/SearchBar';
import { useEffect, useState } from 'react';
import type { Movie } from '../../types/movie';
import { fetchMovies } from '../../services/movieService';
import MovieGrid from '../MovieGrid/MovieGrid';
import Loader from '../Loader/Loader';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import MovieModal from '../MovieModal/MovieModal';
import css from './App.module.css';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocalStorage } from 'usehooks-ts';
import Pagination from '../Pagination/Pagination';


const App = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentMovie, setCurrentMovie] = useState<Movie | null>(null);
    const [lastQueryParams, setLastQueryParams] = useLocalStorage<{ page: number; query: string }>('saved-last-query', {
        page: 1,
        query: '',
    });

    const [movieTitle, setMovieTitle] = useState(() => lastQueryParams?.query ?? '');
    const [page, setPage] = useState(() => lastQueryParams?.page ?? 1);

    const { data, isLoading, isFetched, isError, isSuccess } = useQuery({
        queryKey: ['movies', movieTitle, page],
        queryFn: () => fetchMovies(movieTitle, page),
        enabled: movieTitle !== '',
        placeholderData: keepPreviousData,
        staleTime: 1000 * 60 * 5,
    })

    const totalPages = data?.total_pages ?? 0;

    const onSubmit = (query: string) => {
        setMovieTitle(query);
        setPage(1);
    }

    const openModal = (movie: Movie) => {
        setIsModalOpen(true);
        setCurrentMovie(movie);
    }
    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentMovie(null);
    }

    const handlePageChange = (page: number) => {
        setPage(page);
    }


    useEffect(() => {
        if (isFetched && isSuccess && data?.results.length === 0) {
            toast.error('No movies found for your request.');
            setLastQueryParams((prev) => ({ ...prev, query: '', page: 1 }));
        }
    }, [isFetched, isSuccess, data?.results, setLastQueryParams])

    useEffect(() => {
        setLastQueryParams({ query: movieTitle, page });
    }, [movieTitle, page, setLastQueryParams])


    return (
        <div className={css.app}>
            <SearchBar onSubmit={onSubmit} />
            {totalPages > 1 && <Pagination totalPages={totalPages} page={page} handlePageChange={handlePageChange} />}

            {isError && <ErrorMessage />}
            {isLoading ? <Loader /> : data && data.results.length > 0 && (
                <MovieGrid movies={data.results} onSelect={openModal} />
            )}
            {isModalOpen && <MovieModal movie={currentMovie} onClose={closeModal} />}
            <Toaster />
        </div>
    )
}
export default App;