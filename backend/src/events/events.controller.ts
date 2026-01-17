import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UseInterceptors, UploadedFile, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { AuthGuard } from '../auth/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { MailService } from '../mail/mail.service'; // NEW
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Ticket } from '../schemas/ticket.schema';

@Controller('events')
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly mailService: MailService, // Inject Mail
    @InjectModel(Ticket.name) private ticketModel: Model<Ticket>, // Inject Ticket Model directly to find emails
  ) { }

  @UseGuards(AuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('image', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = extname(file.originalname);
        callback(null, `event-${uniqueSuffix}${ext}`);
      },
    }),
  }))
  create(@Body() createEventDto: CreateEventDto, @UploadedFile() file: Express.Multer.File, @Request() req) {
    if (file) createEventDto.image = file.filename;
    return this.eventsService.create(createEventDto, req.user.sub);
  }

  @Get()
  findAll() {
    return this.eventsService.findAll();
  }

  @UseGuards(AuthGuard)
  @Get('dashboard')
  findForDashboard(@Request() req) {
    return this.eventsService.findForDashboard(req.user.sub, req.user.role);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  @UseInterceptors(FileInterceptor('image', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = extname(file.originalname);
        callback(null, `event-${uniqueSuffix}${ext}`);
      },
    }),
  }))
  update(@Param('id') id: string, @Body() updateEventDto: UpdateEventDto, @UploadedFile() file: Express.Multer.File) {
    if (file) {
      updateEventDto.image = file.filename;
    }
    return this.eventsService.update(id, updateEventDto);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.eventsService.remove(id);
  }

  // NEW: Announcement Endpoint
  @UseGuards(AuthGuard)
  @Post(':id/announce')
  async sendAnnouncement(@Param('id') id: string, @Body() body: { subject: string; message: string }, @Request() req) {
    // 1. Get Event
    const event: any = await this.eventsService.findOne(id);
    if (!event) throw new NotFoundException('Event not found');

    // 2. Security: Only Owner can announce (or Admin)
    if (req.user.role !== 'admin' && event.organizerId !== req.user.sub) {
      throw new UnauthorizedException('You do not have permission to announce for this event');
    }

    // 3. Get Attendees Emails (Valid tickets only)
    const tickets = await this.ticketModel.find({ eventId: id, status: 'valid' });
    const emails = tickets.map(t => t.attendeeEmail);

    if (emails.length === 0) {
      return { message: 'No attendees to message.' };
    }

    // 4. Send Email Blast
    // We send this asynchronously so the frontend doesn't hang
    this.mailService.sendAnnouncement(emails, body.subject, body.message, event.title)
      .catch(err => console.error("Announcement failed", err));

    return { message: `Announcement queuing for ${emails.length} attendees.` };
  }
}