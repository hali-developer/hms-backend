import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AclService } from '../acl.service';
export declare class RbacGuard implements CanActivate {
    private readonly reflector;
    private readonly aclService;
    constructor(reflector: Reflector, aclService: AclService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
