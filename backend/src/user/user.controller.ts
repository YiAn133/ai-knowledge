import { Controller, Post } from '@nestjs/common';
import { UserService } from './user.service.js';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {

  
  }


    @Post('/add')
    async create(username:string,password:string) {
       return this.userService.validateCredentials(username,password) 
    } 
}
