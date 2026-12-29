import {Injectable} from '@nestjs/common'
import { RedisService } from '../redis/redis.service.js' 
import { randomBytes } from 'crypto'

export const ACTIVATION_TOKEN_TTL_SECONDS = 86400
export const TOKEN_PREFIX = 'email:activation:token'
export const USER_PREFIX = 'email:activation:user'


@Injectable()
export class EmailActivationService{
    constructor(private readonly redis:RedisService){}

    private toKenKey(token:string):string{
        return `${TOKEN_PREFIX}${token}`
    }

    private userKey(userId:string):string{
        return `${USER_PREFIX}${userId}`
    }

    async createToken(userId:string):Promise<string>{

        const existing = await this.redis.get(this.userKey(userId));
        if(existing){
            await this.redis.del(this.toKenKey(existing));
        }

        // 生成32字节的随机二进制数据，转为16进制
        const token = randomBytes(32).toString('hex')
        // 这里生成俩个key，可以避免用户发了多条验证码请求，多条都可以验证
        await this.redis.set(
            this.toKenKey(token),
            userId,
            ACTIVATION_TOKEN_TTL_SECONDS
        )
        await this.redis.set(
            this.userKey(userId),
            token,
            ACTIVATION_TOKEN_TTL_SECONDS
        ) 
        return token
    }


    async consumeToken(token: string):Promise<string | null> {
    const userId = await this.redis.get(this.toKenKey(token));
    if (!userId) {
      return null;
    }
    await this.redis.del(this.toKenKey(token));
    await this.redis.del(this.userKey(userId));
    return userId;
  }
}