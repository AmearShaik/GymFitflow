import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 100 })
  total!: number;

  @ApiProperty({ example: 5 })
  totalPages!: number;
}

export class ApiSuccessResponseDto<T> {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: 'Request processed successfully' })
  message!: string;

  @ApiProperty()
  data!: T;

  @ApiPropertyOptional({ nullable: true })
  meta?: PaginationMetaDto | Record<string, unknown> | null;
}

export class ApiErrorDetailDto {
  @ApiProperty({ example: 'VALIDATION_ERROR' })
  code!: string;

  @ApiProperty({ type: [Object], example: [] })
  details!: unknown[];
}

export class ApiErrorResponseDto {
  @ApiProperty({ example: false })
  success!: boolean;

  @ApiProperty({ example: 'Validation failed' })
  message!: string;

  @ApiProperty({ type: ApiErrorDetailDto })
  error!: ApiErrorDetailDto;
}

