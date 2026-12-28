// SetMetadata是 Nest里给路由挂载自定义标签元数据
import {SetMetadata} from '@nestjs/common'

export const IS_PUBLIC_KEY = 'isPublic'

export const Public = () => SetMetadata(IS_PUBLIC_KEY,true)


