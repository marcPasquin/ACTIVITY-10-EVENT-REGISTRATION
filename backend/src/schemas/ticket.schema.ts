import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TicketDocument = Ticket & Document;

@Schema({ timestamps: true })
export class Ticket {
    @Prop({ required: true })
    eventId: string;

    @Prop()
    eventName: string;

    @Prop({ required: true })
    userId: string;

    @Prop({ required: true })
    attendeeName: string;

    @Prop({ required: true })
    attendeeEmail: string;

    @Prop({ required: true, unique: true })
    ticketId: string;

    @Prop({ default: false })
    isScanned: boolean;

    @Prop()
    scannedAt: Date;

    @Prop({ default: 'valid' })
    status: string;
}

export const TicketSchema = SchemaFactory.createForClass(Ticket);