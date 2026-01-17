import { Controller, Get, Patch, Param, Body, UseGuards, Request, UnauthorizedException } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @UseGuards(AuthGuard)
    @Get('profile')
    async getProfile(@Request() req) {
        return this.usersService.findById(req.user.sub);
    }

    @UseGuards(AuthGuard)
    @Patch('profile')
    async updateProfile(@Request() req, @Body() body: { name: string; password?: string }) {
        return this.usersService.updateProfile(req.user.sub, body.name, body.password);
    }

    @UseGuards(AuthGuard)
    @Get()
    async findAll(@Request() req) {
        if (req.user.role !== 'admin') {
            throw new UnauthorizedException('Access Denied: Admins Only');
        }
        return this.usersService.findAll();
    }

    @UseGuards(AuthGuard)
    @Patch(':id/role')
    async updateRole(@Param('id') id: string, @Body('role') role: string, @Request() req) {
        if (req.user.role !== 'admin') {
            throw new UnauthorizedException('Access Denied: Admins Only');
        }
        return this.usersService.updateRole(id, role);
    }

    // NEW: Update Status (Activate/Deactivate)
    @UseGuards(AuthGuard)
    @Patch(':id/status')
    async updateStatus(@Param('id') id: string, @Body('isActive') isActive: boolean, @Request() req) {
        if (req.user.role !== 'admin') {
            throw new UnauthorizedException('Access Denied: Admins Only');
        }
        // Pass requesting user ID for security checks
        return this.usersService.updateStatus(id, isActive, req.user.sub);
    }
}