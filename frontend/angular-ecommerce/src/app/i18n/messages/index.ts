import { LanguageCode } from '../languages';
import { en, Messages } from './en';
import { vi } from './vi';
import { zh } from './zh';
import { ja } from './ja';
import { ko } from './ko';

/** Every language's UI text, bundled so switching needs no request. */
export const MESSAGES: Record<LanguageCode, Messages> = { en, vi, zh, ja, ko };
