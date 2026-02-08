import { Service } from 'typedi';
import { DataSource, type Repository } from 'typeorm';

import { FileEntity } from '@/api/entity/file';

export interface IPaginationOptions {
  page: number;
  listSize: number;
}

export interface IPaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  listSize: number;
  totalPages: number;
}

@Service()
export class FileRepository {
  private readonly repo: Repository<FileEntity>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(FileEntity);
  }

  async create(data: Omit<FileEntity, 'id' | 'uploadedAt' | 'user'>): Promise<FileEntity> {
    const file = this.repo.create(data);
    return this.repo.save(file);
  }

  async findById(id: string): Promise<FileEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  /**
   * @description Find file by ID scoped to the owning user.
   * Ensures ownership isolation - users can only access their own files.
   */
  async findByIdAndUser(id: string, userId: string): Promise<FileEntity | null> {
    return this.repo.findOne({ where: { id, userId } });
  }

  /**
   * @description Paginated list of files for a specific user.
   */
  async findAllByUser(
    userId: string,
    options: IPaginationOptions
  ): Promise<IPaginatedResult<FileEntity>> {
    const { page, listSize } = options;
    const skip = (page - 1) * listSize;

    const [items, total] = await this.repo.findAndCount({
      where: { userId },
      order: { uploadedAt: 'DESC' },
      skip,
      take: listSize,
    });

    return {
      items,
      total,
      page,
      listSize,
      totalPages: Math.ceil(total / listSize) || 1,
    };
  }

  async updateById(
    id: string,
    data: Partial<Pick<FileEntity, 'originalName' | 'extension' | 'mimeType' | 'size' | 'path'>>
  ): Promise<void> {
    await this.repo.update(id, data);
  }

  async deleteById(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
