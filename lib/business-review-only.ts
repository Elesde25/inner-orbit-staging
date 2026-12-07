import hosting from '../.openai/hosting.json';
import { BUSINESS_PUBLIC_RELEASE } from './business-public-release';

// Separate owner-only Business Site. Never enable these prototypes in production.
export const BUSINESS_REVIEW = !BUSINESS_PUBLIC_RELEASE && hosting.project_id === 'appgprj_6b159363e85c8191b36b28921982fded';
