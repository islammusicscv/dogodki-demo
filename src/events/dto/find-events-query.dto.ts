import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

// GET /events?q=...&venue=...&page=...&limit=...
export class FindEventsQueryDto extends PaginationQueryDto {
  // Free-text search in title and venue (user input that reaches SQL!)
  @ApiPropertyOptional({ example: 'jazz' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @ApiPropertyOptional({ example: 'Kino Šiška, Ljubljana' })
  @IsOptional()
  @IsString()
  venue?: string;
}
