import { Controller, Post, Body, Get, Param, Patch, UseGuards, Request } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('tickets')
export class TicketsController {
    constructor(private readonly ticketsService: TicketsService) { }

    @UseGuards(AuthGuard)
    @Post('register')
    create(@Request() req, @Body() body: { eventId: string }) {
        // CORRECT: Passing Name, then Email
        return this.ticketsService.create(req.user.sub, body.eventId, req.user.name, req.user.email);
    }

    @UseGuards(AuthGuard)
    @Get('mine')
    findMyTickets(@Request() req) {
        return this.ticketsService.findMyTickets(req.user.sub);
    }

    @UseGuards(AuthGuard)
    @Get('event/:eventId')
    findByEvent(@Param('eventId') eventId: string) {
        return this.ticketsService.findByEvent(eventId);
    }

    @UseGuards(AuthGuard)
    @Post('scan')
    scan(@Request() req, @Body('qrCode') qrCode: string) {
        return this.ticketsService.scan(qrCode, req.user.sub, req.user.role);
    }

    @UseGuards(AuthGuard)
    @Patch(':ticketId/cancel')
    cancel(@Param('ticketId') ticketId: string, @Request() req) {
        return this.ticketsService.cancel(ticketId, req.user.sub);
    }
}