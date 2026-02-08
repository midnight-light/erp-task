import {
  Authorized,
  CurrentUser,
  Delete,
  Get,
  HttpCode,
  JsonController,
  Param,
  Post,
  Put,
  QueryParams,
  Res,
  UploadedFile,
} from 'routing-controllers';
import { OpenAPI, ResponseSchema } from 'routing-controllers-openapi';
import { Service } from 'typedi';

import { ListQuery } from '@/api/dtos/list-query.dto';
import {
  FileDeleteResponse,
  FileInfoResponse,
  FileListResponse,
} from '@/api/dtos/files/file-response.dto';
import { FileService, type IUploadedFile } from '@/api/services/file.service';
import type { ICurrentUser } from '@/interfaces/auth/token-payload';

import type { Response } from 'express';

import { fileUploadOptions } from '@/config/multer.config';
import { Logger } from '@/lib/logger';
import { createReadStream } from 'fs';

import contentDisposition from 'content-disposition';

@Service()
@Authorized()
@JsonController('/files')
export class FileController {
  private readonly log = new Logger(FileController.name);
  constructor(private readonly fileService: FileService) {}

  @Post('/upload')
  @HttpCode(201)
  @OpenAPI({
    summary: 'Upload a file',
    description: 'Upload a file (multipart/form-data, field name: "file")',
    security: [{ bearerAuth: [] }],
  })
  @ResponseSchema(FileInfoResponse)
  async upload(
    @CurrentUser({ required: true }) currentUser: ICurrentUser,
    @UploadedFile('file', { options: fileUploadOptions, required: true }) file: IUploadedFile
  ) {
    const result = await this.fileService.upload(currentUser.userId, file);
    return { success: true, data: result };
  }

  @Get('/list')
  @OpenAPI({
    summary: 'List files with pagination',
    description: 'Returns a paginated list of files for the authenticated user',
    security: [{ bearerAuth: [] }],
  })
  @ResponseSchema(FileListResponse)
  async list(
    @CurrentUser({ required: true }) currentUser: ICurrentUser,
    @QueryParams() query: ListQuery
  ) {
    const result = await this.fileService.list(currentUser.userId, {
      page: query.page,
      listSize: query.list_size,
    });
    return { success: true, data: result };
  }

  @Get('/download/:id')
  @OpenAPI({
    summary: 'Download a file',
    description: 'Download a file by ID',
    security: [{ bearerAuth: [] }],
  })
  async download(
    @CurrentUser({ required: true }) currentUser: ICurrentUser,
    @Param('id') id: string,
    @Res() res: Response
  ) {
    this.log.info(`Downloading file ${id} for user ${currentUser.userId}`);
    const fileData = await this.fileService.getFileForDownload(id, currentUser.userId);
    const fullName = `${fileData.originalName}${fileData.extension}`;

    res.setHeader('Content-Disposition', contentDisposition(fullName, { type: 'attachment' }));

    res.setHeader('Content-Type', fileData.mimeType);
    res.setHeader('Content-Length', fileData.fileSize);

    const stream = createReadStream(fileData.filePath);

    await new Promise<void>((resolve, reject) => {
      stream.on('error', (err) => {
        stream.destroy();
        reject(err);
      });

      res.on('close', () => {
        if (!stream.closed) stream.destroy(); // if client has disconnected
      });

      res.on('finish', resolve); // if response fully sent

      stream.pipe(res);
    });

    return res;
  }

  @Get('/:id')
  @OpenAPI({
    summary: 'Get file info',
    description: 'Returns metadata for a specific file by ID',
    security: [{ bearerAuth: [] }],
  })
  @ResponseSchema(FileInfoResponse)
  async getById(
    @CurrentUser({ required: true }) currentUser: ICurrentUser,
    @Param('id') id: string
  ) {
    const result = await this.fileService.getById(id, currentUser.userId);
    return { success: true, data: result };
  }

  @Put('/update/:id')
  @OpenAPI({
    summary: 'Replace a file',
    description: 'Upload a new file to replace an existing one',
    security: [{ bearerAuth: [] }],
  })
  @ResponseSchema(FileInfoResponse)
  async update(
    @CurrentUser({ required: true }) currentUser: ICurrentUser,
    @Param('id') id: string,
    @UploadedFile('file', { options: fileUploadOptions, required: true }) file: IUploadedFile
  ) {
    const result = await this.fileService.update(id, currentUser.userId, file);
    return { success: true, data: result };
  }

  @Delete('/delete/:id')
  @HttpCode(200)
  @OpenAPI({
    summary: 'Delete a file',
    security: [{ bearerAuth: [] }],
  })
  @ResponseSchema(FileDeleteResponse)
  async delete(
    @CurrentUser({ required: true }) currentUser: ICurrentUser,
    @Param('id') id: string
  ) {
    await this.fileService.delete(id, currentUser.userId);
    return { success: true, message: 'File deleted successfully' };
  }
}
