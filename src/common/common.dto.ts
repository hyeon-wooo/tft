import { applyDecorators } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiExtraModels,
  ApiOkResponse,
  ApiProperty,
  ApiPropertyOptional,
  getSchemaPath,
} from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

class ErrorResponseDTO {
  @ApiProperty({ description: '에러 메시지' })
  @IsString()
  msg: string;

  @ApiPropertyOptional({ description: '에러코드 (현재 사용하지 않음)' })
  @IsOptional()
  @IsString()
  code?: string;
}

export class DefaultResponseDTO<T = any> {
  @ApiProperty({
    description:
      'API 처리 성공여부. true일 경우 data필드를 함께 응답하고, false일 경우 err필드를 함께 응답함.',
  })
  @IsBoolean()
  success: boolean;

  // @ApiPropertyOptional({ description: '응답 데이터' })
  // @IsOptional()
  data?: T;

  @ApiPropertyOptional({ description: '에러 발생시 에러 메시지 데이터' })
  @IsOptional()
  err?: ErrorResponseDTO;
}

export const ApiCommonResponse = (
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  dataType: Function,
) => {
  const schema = {
    schema: {
      allOf: [
        // { $ref: getSchemaPath(DefaultResponseDTO) },
        {
          properties: {
            data: { $ref: getSchemaPath(dataType) },
          },
        },
      ],
    },
  };

  return applyDecorators(
    ApiExtraModels(dataType),
    method === 'POST' ? ApiCreatedResponse(schema) : ApiOkResponse(schema),
  );
};

export class ImageUrlDTO {
  @ApiProperty({ description: '원본 이미지 경로' })
  @IsString()
  url: string;

  @ApiProperty({
    type: String,
    description: '썸네일 이미지 경로 (256 x 256)',
    nullable: true,
  })
  url256: string | null;

  @ApiProperty({
    type: String,
    description: '썸네일 이미지 경로 (128 x 128)',
    nullable: true,
  })
  url128: string | null;

  @ApiProperty({
    type: String,
    description: '썸네일 이미지 경로 (64 x 64)',
    nullable: true,
  })
  url64: string | null;
}
