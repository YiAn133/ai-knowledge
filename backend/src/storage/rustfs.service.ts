// 这里之所以不直接实例化oss对象，是因为用s3接口去连接阿里云oss。
// 方便后续换别的服务器存储，不用重新写上传下载等代码
import {
    // 创建桶
    CreateBucketCommand,
    // 检查桶是否存在
    HeadBucketCommand,
    // 上传文件到桶
    PutObjectCommand,
    // 连接对象
    S3Client
} from '@aws-sdk/client-s3'
import {
    Injectable,Logger,OnModuleInit,ServiceUnavailableException
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { randomUUID } from 'crypto'
import {extname} from 'path'

@Injectable()
export class RustfsService implements OnModuleInit{

    // 这个日志记录器如何使用的？
    private readonly logger = new Logger(RustfsService.name)
    // 这个是干嘛的？
    private enadbled = false;
    private bucket = '';
    private publicBaseUrl = '';
    private client:S3Client | null = null;

    constructor(private readonly config:ConfigService){}

    onModuleInit() {
        this.enadbled = this.config.get<string>('RUSTFS_ENABLED','true').toLowerCase() !== 'false';
        if(!this.enadbled){
            this.logger.warn('RustFS 已禁用','文件上传跳过')
            return;
        }
        const endpoint = this.config.get<string>('RUSTFS_ENPOINT', 'http://localhost:9000')
        const accessKey = this.config.get<string>('RUSTFS_ACCESS_KEY', 'rustfsadmin')
        const secretKey = this.config.get<string>('RUSTFS_SECRET_KEY', 'rustfsadmin')
        const region = this.config.get<string>('RUSTFS_REGION', 'us-east-1');
        this.bucket = this.config.get<string>('RUSTFS_BUCKET', 'knowledge-hub');
        // /a/b/c/
        this.publicBaseUrl = (
            this.config.get<string>('RUSTFS_PUBLIC_URL') || endpoint
        ).replace(/\/$/, '');

        this.client  = new S3Client({
            endpoint,
            region,
            credentials:{
                accessKeyId:accessKey,
                secretAccessKey:secretKey
            },
            forcePathStyle:true
        })
        this.logger.log(`RustFS 已配置： endpoint=${endpoint}, bucket=${this.bucket}, 
      public=${this.publicBaseUrl}`);
        this.ensureBucket().catch((err) => {
            this.logger.warn(
                `RustFS 初始化 bucket 失败 (首次上传时会重试): ${err instanceof Error ? err.message : err}`
            )
    }) 
    }

    private async ensureBucket():Promise<void>{
        if(!this.client){
            return;
        }
        try {
            // 检查存储服务器是否存在我们的Bucket
            await this.client.send(new HeadBucketCommand({
                Bucket:this.bucket
            }))
            return;
        } catch (error) {
            // 创建bucket
            try {
                await this.client.send(new CreateBucketCommand({
                    Bucket:this.bucket
                }))
                this.logger.log(`RustFS bucket 已创建${this.bucket}`)
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err)
            }
        }
    }
}

