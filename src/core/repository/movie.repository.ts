import { Repository } from 'typeorm';
import { Movie } from '../entity/movie.entity';

export type MovieRepository = Repository<Movie>;
