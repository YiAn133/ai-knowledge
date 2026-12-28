import { Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { UserService } from './user.service.js';
import { RequirePermission } from '../auth/decorators/require-permission.decorator.js';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {

  
  }


    @Post('/add')
    async create(username:string,password:string) {
       return this.userService.validateCredentials(username,password) 
    } 

    @Delete(':id')
    @RequirePermission('system:user')
    async deleteUser(@Param('id') id:string){
      await this.userService.deleteUser(id)
      return {
        message:'删除成功'
      }
    }


}
