import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';
import { UploadFolder } from './dto/presign-upload.dto';

@Injectable()
export class UploadsService {
  private readonly s3: S3Client;
  private readonly bucket: string;
  private readonly publicBaseUrl: string;
  private readonly keyPrefix: string;

  constructor(private readonly config: ConfigService) {
    this.bucket = this.config.get<string>('s3.bucket')!;
    this.publicBaseUrl = this.config.get<string>('s3.publicBaseUrl')!;
    const prefix = this.config.get<string>('s3.keyPrefix')!;
    this.keyPrefix = prefix ? `${prefix}/` : '';

    // On AWS, S3_ENDPOINT and S3_ACCESS_KEY_ID are set to empty: the SDK then uses
    // the real S3 endpoint and the instance role instead of static MinIO keys.
    const accessKeyId = this.config.get<string>('s3.accessKeyId');

    this.s3 = new S3Client({
      endpoint: this.config.get<string>('s3.endpoint') || undefined,
      region: this.config.get<string>('s3.region'),
      forcePathStyle: this.config.get<boolean>('s3.forcePathStyle'),
      credentials: accessKeyId
        ? { accessKeyId, secretAccessKey: this.config.get<string>('s3.secretAccessKey')! }
        : undefined,
      // The browser sends the file, so no checksum can be signed in advance.
      requestChecksumCalculation: 'WHEN_REQUIRED',
    });
  }

  async createPresignedUpload(fileName: string, contentType: string, folder: UploadFolder = 'issues') {
    const key = `${this.keyPrefix}${folder}/${randomUUID()}-${fileName}`;

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(this.s3, command, { expiresIn: 300 });

    return {
      uploadUrl,
      fileUrl: `${this.publicBaseUrl}/${key.split('/').map(encodeURIComponent).join('/')}`,
    };
  }
}
