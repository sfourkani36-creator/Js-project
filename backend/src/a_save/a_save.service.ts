import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ASave } from './entities/a_save.entity';
import { Auth } from '../auth/entities/auth.entity';

@Injectable()
export class ASaveService {
  constructor(
    @InjectRepository(ASave)
    private aSaveRepository: Repository<ASave>,
    @InjectRepository(Auth)
    private authRepository: Repository<Auth>,
  ) {}

  async saveAchievement(userId: number, name: string, description: string) {
    const user = await this.authRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    const achievement = this.aSaveRepository.create({ name, description, user });
    await this.aSaveRepository.save(achievement);
    
    return { 
      message: 'Achievement saved successfully', 
      success: true, 
      achievement: { 
        id: achievement.id, 
        name: achievement.name, 
        description: achievement.description 
      } 
    };
  }

  async bulkSave(userId: number, achievements: Record<string, any>) {
    const user = await this.authRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

   
    const unlockedNames = Object.entries(achievements)
      .filter(([_, unlocked]) => unlocked)
      .map(([name]) => name);

    if (unlockedNames.length === 0) {
      return { success: true, count: 0 };
    }

    
    const existingAchievements = await this.aSaveRepository.find({
      where: { 
        name: In(unlockedNames), 
        user: { id: userId } 
      }
    });

    const existingNames = new Set(existingAchievements.map(a => a.name));
    
  
    const newAchievements = unlockedNames
      .filter(name => !existingNames.has(name))
      .map(name => this.aSaveRepository.create({ 
        name, 
        description: '', 
        user 
      }));


    let savedCount = 0;
    if (newAchievements.length > 0) {
      const saved = await this.aSaveRepository.save(newAchievements);
      savedCount = saved.length;
    }

    return { success: true, count: savedCount };
  }

  async findAllByUser(userId: number) {
    const achievements = await this.aSaveRepository.find({ 
      where: { user: { id: userId } } 
    });
    
    const result = achievements.reduce((acc, a) => {
      acc[a.name] = true;
      return acc;
    }, {} as Record<string, boolean>);
    
    return { success: true, achievements: result };
  }
}