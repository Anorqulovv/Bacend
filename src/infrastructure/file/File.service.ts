import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { promises as fs } from 'fs';
import { basename, join } from 'path';
import { envConfig } from 'src/config';

@Injectable()
export class FileService {
  // ✅ .. ni olib tashladim
  private uploadDir = join(process.cwd(), envConfig.UPLOAD_PATH); // masalan: "uploads/movies"

  private safeName(original: string) {
    const base = basename(original).replace(/\s+/g, '_');
    return `${Date.now()}_${Math.round(Math.random() * 1e9)}_${base}`;
  }

  private urlFor(fileName: string) {
    // envConfig.BASE_URL masalan: http://localhost:7000
    // envConfig.UPLOAD_PATH masalan: uploads/movies
    const p = envConfig.UPLOAD_PATH.replace(/\\/g, '/');
    return `${envConfig.BASE_URL}/${p}/${fileName}`;
  }

  async create(file: Express.Multer.File): Promise<string> {
    try {
      if (!file) throw new BadRequestException('File is required');

      await fs.mkdir(this.uploadDir, { recursive: true });

      // ✅ 1) diskStorage bo'lsa: multer o'zi saqlab bo'lgan bo'ladi
      // file.filename bo'ladi, buffer bo'lmaydi
      const anyFile = file as any;
      if (anyFile.filename && !anyFile.buffer) {
        return this.urlFor(anyFile.filename);
      }

      // ✅ 2) memoryStorage bo'lsa: buffer bor, o'zimiz yozamiz
      if (!file.buffer) {
        throw new BadRequestException('File buffer not found (storage mismatch)');
      }

      const fileName = this.safeName(file.originalname);
      await fs.writeFile(join(this.uploadDir, fileName), file.buffer);

      return this.urlFor(fileName);
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException(
        `Error on uploading file: ${String(error)}`,
      );
    }
  }

  private extractFileName(fileOrUrl: string) {
    // URL bo'lsa ham, filename bo'lsa ham ishlaydi
    try {
      const u = new URL(fileOrUrl);
      return basename(u.pathname);
    } catch {
      return basename(fileOrUrl);
    }
  }

  async delete(fileOrUrl: string): Promise<void> {
    try {
      const name = this.extractFileName(fileOrUrl);
      const fullPath = join(this.uploadDir, name);

      try {
        await fs.access(fullPath);
      } catch {
        throw new BadRequestException('File not found');
      }

      await fs.unlink(fullPath);
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException(
        `Error on deleting file: ${String(error)}`,
      );
    }
  }

  async exist(fileOrUrl: string): Promise<boolean> {
    try {
      const name = this.extractFileName(fileOrUrl);
      const fullPath = join(this.uploadDir, name);

      try {
        await fs.access(fullPath);
        return true;
      } catch {
        return false;
      }
    } catch (error) {
      throw new InternalServerErrorException(
        `Error on checking file: ${String(error)}`,
      );
    }
  }
}
