import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ASaveService } from './a_save.service';

@Controller('achievements')
export class ASaveController {
  constructor(private readonly aSaveService: ASaveService) {}

  @Post(':userId/bulk')
  bulkSave(@Param('userId') userId: string, @Body() achievements: any) {
    return this.aSaveService.bulkSave(+userId, achievements);
  }

  @Get(':userId')
  findAllByUser(@Param('userId') userId: string) {
    return this.aSaveService.findAllByUser(+userId);
  }
}
