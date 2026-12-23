import { Injectable } from '@nestjs/common';
import {UserEntity} from './entities/user.entity.js'
import {Repository} from 'typeorm'
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly UserRepo:Repository<UserEntity>
    ){
    }
   async validateCredentials(username:string,password:string){
        return {
            username,
            password
        }
   }

   async findByUsername(username:string):Promise<UserEntity | null>{
        return this.UserRepo.findOne({where:{username}})
   }
}
