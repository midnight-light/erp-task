import { promises as fs } from 'fs';
import path from 'path';
import { Service } from 'typedi';

import { FileEntity } from '@/api/entity/file';
import {
  FileRepository,
  type IPaginatedResult,
  type IPaginationOptions,
} from '@/api/repositories/file.repository';
import { BadRequestError, NotFoundError } from '@/exceptions/app-error';
import { Logger } from '@/lib/logger';

export interface IUploadedFile {
  originalname: string;
  mimetype: string;
  size: number;
  path: string;
  filename: string;
}

export interface IFileInfo {
  id: string;
  originalName: string;
  extension: string;
  mimeType: string;
  size: number;
  uploadedAt: Date;
}

export interface IFileDownload {
  filePath: string;
  originalName: string;
  extension: string;
  mimeType: string;
  fileSize: number;
}

@Service()
export class FileService {
  private readonly log = new Logger(FileService.name);

  constructor(private readonly fileRepository: FileRepository) {}

  /**
   * @description Upload a new file.
   *
   * Flow:
   * 1. Extract metadata (name, ext, mime, size) from multer file
   * 2. Persist metadata + disk path in DB
   * 3. Return safe file info (no internal path)
   */
  async upload(userId: string, file: IUploadedFile): Promise<IFileInfo> {
    if (!file) {
      throw new BadRequestError('File is required');
    }

    const extension = path.extname(file.originalname).toLowerCase() || '';
    const originalName = path.basename(file.originalname, extension);

    const entity = await this.fileRepository.create({
      originalName,
      extension,
      mimeType: file.mimetype,
      size: file.size,
      path: file.path,
      userId,
    });

    this.log.info(
      `File uploaded: ${entity.id} (${originalName}${extension}, ${file.size} bytes) by user ${userId}`
    );

    return this.toFileInfo(entity);
  }

  async getById(fileId: string, userId: string): Promise<IFileInfo> {
    const file = await this.findOwnedFileOrFail(fileId, userId);
    return this.toFileInfo(file);
  }

  async list(userId: string, options: IPaginationOptions): Promise<IPaginatedResult<IFileInfo>> {
    const result = await this.fileRepository.findAllByUser(userId, options);
    return {
      ...result,
      items: result.items.map((f) => this.toFileInfo(f)),
    };
  }

  /**
   * @description Resolve file path + metadata for download.
   */
  async getFileForDownload(fileId: string, userId: string): Promise<IFileDownload> {
    const file = await this.findOwnedFileOrFail(fileId, userId);

    let stat: import('fs').Stats;
    try {
      stat = await fs.stat(file.path);
    } catch (err: unknown) {
      const code = (err as NodeJS.ErrnoException).code;
      this.log.error(`File stat failed (${code}): ${file.path} (id: ${file.id})`);
      throw new NotFoundError('File not found on storage');
    }

    if (!stat.isFile()) {
      this.log.error(`Path is not a regular file: ${file.path} (id: ${file.id})`);
      throw new NotFoundError('File not found on storage');
    }

    return {
      filePath: file.path,
      originalName: file.originalName,
      extension: file.extension,
      mimeType: file.mimeType,
      fileSize: stat.size,
    };
  }

  /**
   * @description Replace an existing file with a new upload.
   *
   * Flow:
   * 1. Verify ownership
   * 2. Delete old file from disk
   * 3. Update metadata in DB with new file info
   * 4. Return updated info
   */
  async update(fileId: string, userId: string, newFile: IUploadedFile): Promise<IFileInfo> {
    const existingFile = await this.findOwnedFileOrFail(fileId, userId);

    const extension = path.extname(newFile.originalname).toLowerCase() || '';
    const originalName = path.basename(newFile.originalname, extension);

    await this.fileRepository.updateById(fileId, {
      originalName,
      extension,
      mimeType: newFile.mimetype,
      size: newFile.size,
      path: newFile.path,
    });

    const updated = await this.fileRepository.findById(fileId);
    if (!updated) {
      throw new NotFoundError('File not found after update');
    }

    // Remove old file from disk
    await this.deleteFileFromDisk(existingFile.path);

    this.log.info(`File updated: ${fileId} by user ${userId}`);

    return this.toFileInfo(updated);
  }

  /**
   * @description Delete a file (DB record + disk).
   */
  async delete(fileId: string, userId: string): Promise<void> {
    const file = await this.findOwnedFileOrFail(fileId, userId);

    await this.fileRepository.deleteById(fileId);
    await this.deleteFileFromDisk(file.path);

    this.log.info(`File deleted: ${fileId} by user ${userId}`);
  }

  private async findOwnedFileOrFail(fileId: string, userId: string): Promise<FileEntity> {
    const file = await this.fileRepository.findByIdAndUser(fileId, userId);
    if (!file) {
      throw new NotFoundError('File not found');
    }
    return file;
  }

  private async deleteFileFromDisk(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
    } catch (err) {
      this.log.warn(`Failed to delete file from disk: ${filePath}`, err);
      // Non-critical - DB record will still be removed. Logging to ELK/Sentry for monitoring.
    }
  }

  private toFileInfo(file: FileEntity): IFileInfo {
    return {
      id: file.id,
      originalName: file.originalName,
      extension: file.extension,
      mimeType: file.mimeType,
      size: Number(file.size),
      uploadedAt: file.uploadedAt,
    };
  }
}
