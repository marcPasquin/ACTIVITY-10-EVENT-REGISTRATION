import { Controller, Get, UseGuards, Request, UnauthorizedException } from '@nestjs/common';
import { StatsService } from './stats.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) { }

  @UseGuards(AuthGuard)
  @Get('dashboard')
  getStats(@Request() req) {
    if (req.user.role !== 'admin') {
      throw new UnauthorizedException('Admin access required');
    }
    return this.statsService.getDashboardStats();
  }
}