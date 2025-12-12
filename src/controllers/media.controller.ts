import BaseController from './base';
import Media from "../entities/media.entity";
import fileUpload from "express-fileupload";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

export default class MediaController extends BaseController {
    static entity: any = Media;
    
    // Directory where media files will be stored
    static readonly UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
    static readonly IMAGE_DIR = path.join(this.UPLOAD_DIR, 'images');
    static readonly VIDEO_DIR = path.join(this.UPLOAD_DIR, 'videos');

    // Supported file types
    static readonly IMAGE_MIMETYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/tiff'];
    static readonly VIDEO_MIMETYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];

    /**
     * Ensures the upload directories exist
     */
    static async ensureUploadDirs(): Promise<void> {
        await fs.mkdir(this.IMAGE_DIR, { recursive: true });
        await fs.mkdir(this.VIDEO_DIR, { recursive: true });
    }

    /**
     * Checks if the file is an image
     */
    static isImage(file: fileUpload.UploadedFile): boolean {
        return this.IMAGE_MIMETYPES.includes(file.mimetype);
    }

    /**
     * Checks if the file is a video
     */
    static isVideo(file: fileUpload.UploadedFile): boolean {
        return this.VIDEO_MIMETYPES.includes(file.mimetype);
    }

    /**
     * Converts an image to JPEG format using sharp
     */
    static async convertToJpeg(data: Buffer): Promise<Buffer> {
        return sharp(data)
            .jpeg({ mozjpeg: true, quality: 85 })
            .toBuffer();
    }

    /**
     * Saves an image file, converting it to JPEG format
     */
    static async saveImage(file: fileUpload.UploadedFile, id: number): Promise<string> {
        await this.ensureUploadDirs();
        
        const filename = `${id}.jpg`;
        const filepath = path.join(this.IMAGE_DIR, filename);
        
        // Convert to JPEG
        const jpegBuffer = await this.convertToJpeg(file.data);
        await fs.writeFile(filepath, jpegBuffer);
        
        return `/uploads/images/${filename}`;
    }

    /**
     * Saves a video file
     */
    static async saveVideo(file: fileUpload.UploadedFile, id: number): Promise<string> {
        await this.ensureUploadDirs();
        
        // Determine file extension based on mimetype
        const extMap: Record<string, string> = {
            'video/mp4': '.mp4',
            'video/webm': '.webm',
            'video/ogg': '.ogg',
            'video/quicktime': '.mov',
            'video/x-msvideo': '.avi',
            'video/x-matroska': '.mkv'
        };
        
        const ext = extMap[file.mimetype] || '.mp4';
        const filename = `${id}${ext}`;
        const filepath = path.join(this.VIDEO_DIR, filename);
        
        await fs.writeFile(filepath, file.data);
        
        return `/uploads/videos/${filename}`;
    }

    /**
     * Saves a media file (image or video)
     */
    static async saveMedia(file: fileUpload.UploadedFile, id: number): Promise<string> {
        if (this.isImage(file)) {
            return this.saveImage(file, id);
        } else if (this.isVideo(file)) {
            return this.saveVideo(file, id);
        } else {
            throw new Error(`Unsupported file type: ${file.mimetype}`);
        }
    }

    /**
     * Deletes a media file by its path
     */
    static async deleteMedia(mediaPath: string): Promise<void> {
        const fullPath = path.join(this.UPLOAD_DIR, '..', mediaPath);
        try {
            await fs.unlink(fullPath);
        } catch (err) {
            // File might not exist, ignore the error
            console.warn(`Could not delete media file: ${fullPath}`);
        }
    }
}
