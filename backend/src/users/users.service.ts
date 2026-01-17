import { Injectable, NotFoundException, ForbiddenException, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) { }

    // UPDATED: Added try-catch for duplicate email handling
    async create(name: string, email: string, pass: string, role: string = 'attendee'): Promise<UserDocument> {
        const hashedPassword = await bcrypt.hash(pass, 10);
        const newUser = new this.userModel({ name, email, password: hashedPassword, role, isActive: true });

        try {
            return await newUser.save();
        } catch (error) {
            // Catch MongoDB Duplicate Key Error (E11000)
            if (error.code === 11000) {
                throw new ConflictException('User with this email already exists');
            }
            throw new InternalServerErrorException('Database Error: Failed to register user');
        }
    }

    async findOne(email: string): Promise<UserDocument | null> {
        return this.userModel.findOne({ email }).exec();
    }

    async findById(id: string): Promise<UserDocument | null> {
        return this.userModel.findById(id, { password: 0 }).exec();
    }

    async findAll(): Promise<UserDocument[]> {
        return this.userModel.find({}, { password: 0 }).sort({ createdAt: -1 }).exec();
    }

    async updateRole(id: string, role: string): Promise<UserDocument> {
        const user = await this.userModel.findByIdAndUpdate(id, { role }, { new: true }).exec();
        if (!user) throw new NotFoundException('User not found');
        return user;
    }

    async updateProfile(id: string, name: string, password?: string) {
        const updates: any = { name };
        if (password) {
            updates.password = await bcrypt.hash(password, 10);
        }
        const user = await this.userModel.findByIdAndUpdate(id, updates, { new: true }).exec();
        if (!user) throw new NotFoundException('User not found');
        return user;
    }

    async updateStatus(targetUserId: string, isActive: boolean, requestingUserId: string) {
        const targetUser = await this.userModel.findById(targetUserId);
        if (!targetUser) throw new NotFoundException('User not found');

        if (targetUserId === requestingUserId) {
            throw new ForbiddenException('You cannot deactivate your own account.');
        }

        if (targetUser.role === 'admin') {
            throw new ForbiddenException('You cannot deactivate another Administrator.');
        }

        targetUser.isActive = isActive;
        return targetUser.save();
    }
}