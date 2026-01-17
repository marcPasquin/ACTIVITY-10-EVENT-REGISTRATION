import { IsString, IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTicketDto {
    @ApiProperty({ example: 'event-123', description: 'ID of the event' })
    @IsString()
    @IsNotEmpty()
    eventId: string;

    @ApiProperty({ example: 'John Doe', description: 'Name of attendee' })
    @IsString()
    @IsNotEmpty()
    attendeeName: string;

    @ApiProperty({ example: 'john@example.com', description: 'Email of attendee' })
    @IsEmail()
    attendeeEmail: string;
}