declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    GUIDES_MARKETPLACE_ENABLED?: string;
  }
}
