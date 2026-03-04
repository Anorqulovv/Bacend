import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { BaseService } from 'src/infrastructure/utils/BaseService';
import { Movie } from 'src/core/entity/movie.entity';
import { succesRes } from 'src/infrastructure/utils/succes-res';
import { ISucces } from 'src/infrastructure/utils/succes.interface';

import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';

@Injectable()
export class MoviesService extends BaseService<CreateMovieDto, UpdateMovieDto, Movie> {
  constructor(
    @InjectRepository(Movie)
    private readonly movieRepo: Repository<Movie>,
  ) {
    super(movieRepo);
  }

  async createMovie(dto: CreateMovieDto): Promise<ISucces> {
    const movie = this.getRepository.create({
      ...dto,
    });

    const saved = await this.getRepository.save(movie);
    return succesRes(saved, 201);
  }

  async updateMovie(id: string, dto: UpdateMovieDto): Promise<ISucces> {
    const movie = await this.getRepository.findOne({ where: { id } });
    if (!movie) throw new NotFoundException(`Movie with ID ${id} not found`);

    await this.getRepository.update(id, dto);

    const updated = await this.getRepository.findOne({ where: { id } });
    return succesRes(updated);
  }

  async deleteMovie(id: string): Promise<ISucces> {
    const movie = await this.getRepository.findOne({ where: { id } });
    if (!movie) throw new NotFoundException(`Movie with ID ${id} not found`);

    await this.getRepository.delete(id);
    return succesRes({ message: 'Movie deleted successfully' });
  }
}