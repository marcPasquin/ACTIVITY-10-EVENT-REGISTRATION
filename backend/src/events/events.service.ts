import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event, EventDocument } from './schemas/event.schema';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  constructor(@InjectModel(Event.name) private eventModel: Model<EventDocument>) { }

  async create(createEventDto: CreateEventDto, organizerId: string): Promise<Event> {
    const eventDate = new Date(createEventDto.date);
    const now = new Date();
    if (eventDate < now) {
      throw new BadRequestException('Event date cannot be in the past.');
    }

    const existingEvent = await this.eventModel.findOne({
      title: { $regex: new RegExp(`^${createEventDto.title}$`, 'i') },
      isDeleted: false
    });

    if (existingEvent) {
      throw new ConflictException('An event with this title already exists.');
    }

    const newEvent = new this.eventModel({
      ...createEventDto,
      organizerId,
    });
    return newEvent.save();
  }

  async findAll(): Promise<Event[]> {
    // Public List: Show ONLY Active & Upcoming
    const now = new Date();
    return this.eventModel.find({
      isDeleted: false,
      date: { $gte: now }
    }).sort({ date: 1 }).exec();
  }

  async findForDashboard(userId: string, role: string) {
    // FIX: Removed 'isDeleted: false' so the Dashboard gets EVERYTHING (including archived/deleted)
    const query: any = {};

    if (role !== 'admin') {
      query.organizerId = userId;
    }

    // Sort by created date so newest actions are top
    return this.eventModel.find(query).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Event> {
    // Allow finding deleted events if specifically requested by ID (for reports)
    const event = await this.eventModel.findById(id).exec();
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async update(id: string, updateEventDto: UpdateEventDto): Promise<Event> {
    if (updateEventDto.date) {
      const eventDate = new Date(updateEventDto.date);
      if (eventDate < new Date()) {
        throw new BadRequestException('Event date cannot be in the past.');
      }
    }

    const updatedEvent = await this.eventModel.findByIdAndUpdate(id, updateEventDto, { new: true }).exec();
    if (!updatedEvent) throw new NotFoundException('Event not found');
    return updatedEvent;
  }

  async remove(id: string): Promise<Event> {
    // Soft Delete
    const deletedEvent = await this.eventModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).exec();
    if (!deletedEvent) throw new NotFoundException('Event not found');
    return deletedEvent;
  }
}