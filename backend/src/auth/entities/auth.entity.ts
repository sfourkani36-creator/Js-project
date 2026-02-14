import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { ASave } from '../../a_save/entities/a_save.entity';

@Entity()
export class Auth {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column()
  password: string;

    @Column({ unique: true }) 
  email: string;

  @OneToMany(() => ASave, (achievments) => achievments.user)
  achievements: ASave[];
}
