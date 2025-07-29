import { applyDecorators } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiExtraModels,
  ApiOkResponse,
  ApiProperty,
  ApiPropertyOptional,
  getSchemaPath,
} from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class ErrorResponseDTO {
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
        { $ref: getSchemaPath(DefaultResponseDTO) },
        {
          properties: {
            data: { $ref: getSchemaPath(dataType) },
          },
        },
      ],
    },
  };

  return applyDecorators(
    ApiExtraModels(DefaultResponseDTO, dataType),
    method === 'POST' ? ApiCreatedResponse(schema) : ApiOkResponse(schema),
  );
};

export class ActivateBodyDTO {
  @ApiProperty({ description: '활성화 여부' })
  @IsBoolean()
  active: boolean;
}
export class ActivateResopnseDTO {
  @ApiProperty({ description: '변경된 활성화 여부' })
  @IsBoolean()
  active: boolean;
}

export class ListQueryDTO {
  @ApiProperty({ description: '몇번째 데이터부터 받을건지. 시작값=0' })
  @IsNumber()
  from: number;
  @ApiProperty({ description: '최대 몇개의 데이터를 받을건지' })
  @IsNumber()
  limit: number;

  @ApiProperty({
    description: '총 개수 필요 여부. 가급적 첫 페이지를 호출할때만 전달. y | n',
  })
  @IsOptional()
  @IsString()
  needTotalCount?: 'y' | 'n';
}

export class SortQueryDTO {
  @ApiProperty({ description: '정렬 방향. 기본값=desc' })
  @IsOptional()
  @IsString()
  sortDirection?: 'asc' | 'desc';
}
