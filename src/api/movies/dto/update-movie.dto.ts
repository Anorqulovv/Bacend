import { PartialType } from '@nestjs/mapped-types';
import { CreateMovieDto } from './create-movie.dto';
import {
  IsOptional,
  IsString,
  IsDateString,
  IsInt,
  Min,
  IsEnum,
} from 'class-validator';
import { MovieStatus } from 'src/common/enum/movieStatus';

export class UpdateMovieDto extends PartialType(CreateMovieDto) {
  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  movieDate?: string;

  @IsOptional()
  @IsString()
  movieGenre?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  movieWievers?: number;

  @IsOptional()
  @IsEnum(MovieStatus)
  status?: MovieStatus;
}
