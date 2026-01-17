import { Module, Global } from '@nestjs/common';
import { MailService } from './mail.service';

@Global() // Make it available everywhere without importing it repeatedly
@Module({
    providers: [MailService],
    exports: [MailService],
})
export class MailModule { }