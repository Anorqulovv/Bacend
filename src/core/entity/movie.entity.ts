import { Column, Entity } from 'typeorm';
import { BaseEntity } from 'src/common/database/BaseEntity';
import { MovieStatus } from 'src/common/enum/movieStatus';

@Entity('movies')
export class Movie extends BaseEntity {
  @Column({ type: 'varchar', nullable: true })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'varchar' })
  movie: string;

  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  movieDate: string;

  @Column({ type: 'varchar' })
  image: string;

  @Column({ type: 'varchar', nullable: true, default: '' })
  movieGenre: string;

  @Column({ type: 'int', nullable: true, default: 0 })
  movieWievers: number;

  @Column({ type: 'enum', enum: MovieStatus, default: MovieStatus.OPEN })
  status: MovieStatus;
}
