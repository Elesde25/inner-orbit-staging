declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    GUIDES_MARKETPLACE_ENABLED?: string;
    GUIDES_REVIEW_ENABLED?: string;
    GUIDES_APPLICATIONS_ENABLED?: string;
    GUIDES_TERMS_VERSION?: string;
    GUIDES_ALLOWED_CATEGORIES?: string;
    IO_MODERATOR_ACCOUNT_IDS?: string;
  }
}
