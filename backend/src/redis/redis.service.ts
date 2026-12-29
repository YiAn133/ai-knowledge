import {Injectable,OnModuleDestroy} from '@nestjs/common'
import {ConfigService}  from '@nestjs/config'
import {Redis} from 'ioredis';

// OnModuleDestroy生命周期钩子，模块销毁时调用，这里是为了释放redis连接
// 让我学到了要仔细思考，这个类是否要封装。如果后续可能改变或者复用，我们就要进行封装
@Injectable()
export class RedisService implements OnModuleDestroy{
    private readonly client: Redis;
    constructor(private readonly config: ConfigService) {
        const password = this.config.get<string>('REDIS_PASSWORD');
        this.client = new Redis({
            host: this.config.get<string>('REDIS_HOST', 'localhost'),
            port: this.config.get<number>('REDIS_PORT', 6380),
            password: password || undefined,
            db: this.config.get<number>('REDIS_DB', 0),
            maxRetriesPerRequest: 3,
        })
    }

    async get(key: string): Promise<string | null> {
        return this.client.get(key);
    }
    async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
        console.log(ttlSeconds, '-----------------');
        if (ttlSeconds !== undefined) {
            await this.client.set(key, value, 'EX', ttlSeconds);
            return;
        }
        await this.client.set(key, value);
    }
    async del(key: string): Promise<void> {
        await this.client.del(key);
    }
    
    async ttl(key: string): Promise<number> {
        return this.client.ttl(key);
    } 

    async onModuleDestroy():Promise<void>{
        await this.client.quit()
    }

}