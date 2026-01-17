import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TicketsService } from './tickets.service';
import { TicketsController } from './tickets.controller';
import { Ticket, TicketSchema } from '../schemas/ticket.schema';
import { EventsModule } from '../events/events.module'; // Import this!

@Module({
    imports: [
        MongooseModule.forFeature([{ name: Ticket.name, schema: TicketSchema }]),
        EventsModule, // Add this
    ],
    controllers: [TicketsController],
    providers: [TicketsService],
})
export class TicketsModule { }