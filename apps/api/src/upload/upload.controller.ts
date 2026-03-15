import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { AdminGuard } from '../common/guards/admin.guard';

@ApiTags('Upload')
@Controller('upload')
@UseGuards(AuthGuard('jwt'), AdminGuard)
@ApiBearerAuth()
export class UploadController {
  @Post('image')
  @ApiOperation({ summary: 'Upload a single image (admin only)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  uploadImage(
    @UploadedFile() file: Express.Multer.File,
  ): { url: string; filename: string } {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    return {
      url: `/uploads/${file.filename}`,
      filename: file.filename,
    };
  }

  @Post('images')
  @ApiOperation({ summary: 'Upload multiple images (admin only, max 5)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files', 5))
  uploadImages(
    @UploadedFiles() files: Express.Multer.File[],
  ): { urls: string[]; filenames: string[] } {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }
    return {
      urls: files.map((f) => `/uploads/${f.filename}`),
      filenames: files.map((f) => f.filename),
    };
  }
}
