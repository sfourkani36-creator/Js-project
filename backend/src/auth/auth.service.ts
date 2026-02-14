import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Auth } from './entities/auth.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Auth)
    private authRepository: Repository<Auth>,
  ) {}

  async signup(user: any) {
    let exist = await this.authRepository.findOne({ where: { email: user.email } });
    if (exist) {
      throw new ConflictException('player already exists');
    }

    const salt = await bcrypt.genSalt();
    user.password = await bcrypt.hash(user.password, salt);

    const savedUser = await this.authRepository.save(user);
    return { message: 'User registered successfully', success: true, user: { id: savedUser.id, email: savedUser.email, username: savedUser.username } };
  }

  async login(user: any) {
    let u = await this.authRepository.findOne({ where: { email: user.email } });
    if (!u) {
      throw new BadRequestException('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(user.password, u.password);
    if (!isMatch) {
      throw new BadRequestException('Invalid email or password');
    }

    return { message: 'Login successful', success: true, user: { id: u.id, email: u.email, username: u.username } };
  }
}
