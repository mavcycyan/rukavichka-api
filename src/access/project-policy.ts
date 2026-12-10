import { accessConfig } from './access.config.js';
import { Policy } from './policy.js';

export const policy = new Policy(accessConfig);
