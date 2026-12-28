import { SetMetadata } from "@nestjs/common";
import { RoleCodeValue } from "../../common/constants/roles.js";

export const ROLES_KEY = 'roles'

export const Roles = (...roles:RoleCodeValue[]) => SetMetadata(ROLES_KEY,roles)

