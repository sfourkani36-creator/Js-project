import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { Auth } from '../../auth/entities/auth.entity';

@Entity()
@Unique(['name', 'user'])
export class ASave {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => Auth, (user) => user.achievements)
  @JoinColumn({ name: 'userId' })
  user: Auth;
}
