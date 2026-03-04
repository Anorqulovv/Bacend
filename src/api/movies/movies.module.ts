import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MoviesService } from './movies.service';
import { MoviesController } from './movies.controller';

import { Movie } from 'src/core/entity/movie.entity';
import { FileService } from 'src/infrastructure/file/File.service';

@Module({
  imports: [TypeOrmModule.forFeature([Movie])],
  controllers: [MoviesController],
  providers: [MoviesService, FileService],
})
export class MoviesModule {}
