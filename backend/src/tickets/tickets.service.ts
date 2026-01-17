import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Ticket, TicketDocument } from '../schemas/ticket.schema';
import { EventsService } from '../events/events.service';
import { MailService } from '../mail/mail.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TicketsService {
    constructor(
        @InjectModel(Ticket.name) private ticketModel: Model<TicketDocument>,
        private eventsService: EventsService,
        private mailService: MailService,
    ) { }

    async create(userId: string, eventId: string, name: string, email: string) {
        const event: any = await this.eventsService.findOne(eventId);
        if (!event) throw new NotFoundException('Event not found');

        if (event.registeredCount >= event.capacity) {
            throw new BadRequestException('Event is Sold Out');
        }

        const existingTicket = await this.ticketModel.findOne({ userId, eventId, status: 'valid' });
        if (existingTicket) {
            throw new BadRequestException('You are already registered for this event');
        }

        const ticketId = uuidv4();
        const newTicket = new this.ticketModel({
            eventId,
            eventName: event.title,
            userId,
            attendeeName: name,
            attendeeEmail: email,
            ticketId,
            status: 'valid'
        });

        await this.eventsService.update(eventId, { registeredCount: event.registeredCount + 1 } as any);

        await newTicket.save();

        this.mailService.sendTicketEmail(email, name, event.title, ticketId)
            .catch(err => console.error("Email failed", err));

        return newTicket;
    }

    async findMyTickets(userId: string) {
        return this.ticketModel.find({ userId }).sort({ createdAt: -1 }).exec();
    }

    async findByEvent(eventId: string) {
        return this.ticketModel.find({ eventId }).sort({ attendeeName: 1 }).exec();
    }

    async scan(ticketId: string, scannerId: string, scannerRole: string) {
        const ticket = await this.ticketModel.findOne({ ticketId });
        if (!ticket) throw new NotFoundException('Invalid Ticket ID');

        if (ticket.status === 'cancelled') {
            throw new BadRequestException('This ticket has been cancelled.');
        }

        const event: any = await this.eventsService.findOne(ticket.eventId);
        if (!event) throw new NotFoundException('Event data not found');

        if (scannerRole === 'organizer' && event.organizerId !== scannerId) {
            throw new ForbiddenException('You do not have permission to scan tickets for this event.');
        }

        if (ticket.isScanned) throw new BadRequestException('Ticket already used');

        ticket.isScanned = true;
        ticket.scannedAt = new Date();
        await ticket.save();
        return { valid: true, attendee: ticket.attendeeName, message: 'Access Granted' };
    }

    async cancel(ticketId: string, userId: string) {
        const ticket = await this.ticketModel.findOne({ ticketId });
        if (!ticket) throw new NotFoundException('Ticket not found');

        if (ticket.userId !== userId) {
            throw new ForbiddenException('You can only cancel your own tickets');
        }

        if (ticket.status === 'cancelled') {
            throw new BadRequestException('Ticket is already cancelled');
        }

        ticket.status = 'cancelled';
        await ticket.save();

        const event: any = await this.eventsService.findOne(ticket.eventId);
        if (event) {
            const newCount = Math.max(0, event.registeredCount - 1);
            await this.eventsService.update(ticket.eventId, { registeredCount: newCount } as any);
        }

        return { message: 'Ticket cancelled successfully' };
    }
}