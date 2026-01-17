import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/schemas/user.schema';
import { Event, EventDocument } from '../events/schemas/event.schema';
import { Ticket, TicketDocument } from '../schemas/ticket.schema';

@Injectable()
export class StatsService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(Ticket.name) private ticketModel: Model<TicketDocument>,
  ) { }

  async getDashboardStats() {
    // Run all count queries in parallel for speed
    const [totalUsers, totalEvents, totalTickets, recentTickets] = await Promise.all([
      this.userModel.countDocuments(),
      this.eventModel.countDocuments(),
      this.ticketModel.countDocuments(),
      // Get the 5 most recently sold tickets
      this.ticketModel.find().sort({ createdAt: -1 }).limit(5).exec()
    ]);

    return {
      totalUsers,
      totalEvents,
      totalTickets,
      // UPDATED: Simulate revenue (e.g., ₱500 per ticket)
      estimatedRevenue: totalTickets * 500,
      recentActivity: recentTickets
    };
  }
}