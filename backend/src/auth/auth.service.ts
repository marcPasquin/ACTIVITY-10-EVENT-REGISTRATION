import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService
    ) { }

    async signIn(email: string, pass: string) {
        const user = await this.usersService.findOne(email);

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        // NEW: Check if account is active
        if (user.isActive === false) {
            throw new UnauthorizedException('Your account has been deactivated. Contact Admin.');
        }

        const isMatch = await bcrypt.compare(pass, user.password);
        if (!isMatch) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payload = { sub: user._id, email: user.email, role: user.role, name: user.name };

        return {
            access_token: await this.jwtService.signAsync(payload),
            role: user.role,
            name: user.name,
        };
    }

    async register(name: string, email: string, pass: string, role: string) {
        return this.usersService.create(name, email, pass, role);
    }
}