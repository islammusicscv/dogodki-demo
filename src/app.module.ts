import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsModule } from './events/events.module';
import { TicketsModule } from './tickets/tickets.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { config } from './config';
import { HealthController } from './health/health.controller';
import { SeedService } from './seed/seed.service';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: config.dbPath,
      autoLoadEntities: true,
      // Development only: tables follow the entities. Production uses migrations (deploy).
      synchronize: true,
    }),
    EventsModule,
    TicketsModule,
    UsersModule,
    AuthModule,
  ],
  controllers: [HealthController],
  providers: [SeedService],
})
export class AppModule {}
