import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsNumber, IsString, ValidateNested } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';

class SuccessResponse {
  @IsBoolean()
  @JSONSchema({ example: true })
  success!: boolean;
}

export class FileInfoData {
  @IsString()
  @JSONSchema({ description: 'File UUID', example: 'a1b2c3d4-e5f6-...' })
  id!: string;

  @IsString()
  @JSONSchema({ description: 'Original file name (without extension)', example: 'report' })
  originalName!: string;

  @IsString()
  @JSONSchema({ description: 'File extension', example: '.pdf' })
  extension!: string;

  @IsString()
  @JSONSchema({ description: 'MIME type', example: 'application/pdf' })
  mimeType!: string;

  @IsNumber()
  @JSONSchema({ description: 'File size in bytes', example: 102400 })
  size!: number;

  @IsString()
  @JSONSchema({ description: 'Upload date', example: '2025-01-15T10:30:00.000Z' })
  uploadedAt!: string;
}

export class FileInfoResponse extends SuccessResponse {
  @ValidateNested()
  @Type(() => FileInfoData)
  data!: FileInfoData;
}

export class PaginatedFileListData {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FileInfoData)
  items!: FileInfoData[];

  @IsInt()
  @JSONSchema({ description: 'Total number of files', example: 42 })
  total!: number;

  @IsInt()
  @JSONSchema({ description: 'Current page', example: 1 })
  page!: number;

  @IsInt()
  @JSONSchema({ description: 'Items per page', example: 10 })
  listSize!: number;

  @IsInt()
  @JSONSchema({ description: 'Total number of pages', example: 5 })
  totalPages!: number;
}

export class FileListResponse extends SuccessResponse {
  @ValidateNested()
  @Type(() => PaginatedFileListData)
  data!: PaginatedFileListData;
}

export class FileDeleteResponse extends SuccessResponse {
  @IsString()
  @JSONSchema({ description: 'Message', example: 'File deleted successfully' })
  message!: string;
}
