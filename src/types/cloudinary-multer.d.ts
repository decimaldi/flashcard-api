declare module 'cloudinary-multer' {
  import { StorageEngine } from 'multer';
  
  interface CloudinaryStorageOptions {
    cloudinary: any;
    params?: {
      folder?: string;
      allowed_formats?: string[];
      resource_type?: string;
    };
  }

  export function storage(options: CloudinaryStorageOptions): StorageEngine;
  
  export interface MulterOptions {
    cloudinary: any;
    upload_preset?: string;
  }
  
  export default {
    storage,
  };
}