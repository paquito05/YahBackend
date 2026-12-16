import { SetMetadata } from '@nestjs/common';

export const PERMISSION_KEY = 'permission';
export const Permission = (...codes: string[]) =>
  SetMetadata(PERMISSION_KEY, codes);
