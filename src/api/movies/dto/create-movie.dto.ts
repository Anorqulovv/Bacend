import { IsNotEmpty, IsString, IsUrl } from 'class-validator';

export class CreateMovieDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsUrl({ require_protocol: true })
  movie: string;

  @IsNotEmpty()
  @IsUrl({ require_protocol: true })
  image: string;
}
