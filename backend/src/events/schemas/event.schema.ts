import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type EventDocument = Event & Document;

@Schema({ timestamps: true })
export class Event {
    @Prop({ required: true })
    title: string;

    @Prop({ required: true })
    date: Date;

    @Prop({ required: true })
    location: string;

    @Prop({ required: true })
    capacity: number;

    @Prop({ default: 0 })
    registeredCount: number;

    @Prop({ required: true })
    organizerId: string;

    @Prop()
    image: string;

    @Prop({ default: false })
    isDeleted: boolean;
}

export const EventSchema = SchemaFactory.createForClass(Event);