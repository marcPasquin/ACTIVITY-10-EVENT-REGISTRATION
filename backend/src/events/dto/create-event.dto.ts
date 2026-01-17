export class CreateEventDto {
    title: string;
    description?: string;
    date: Date;
    location: string;
    capacity: number;
    image?: string;
}