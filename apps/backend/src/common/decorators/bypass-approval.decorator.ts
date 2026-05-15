import { SetMetadata } from '@nestjs/common';

export const BYPASS_APPROVAL_KEY = 'bypassApproval';
export const BypassApproval = () => SetMetadata(BYPASS_APPROVAL_KEY, true);
