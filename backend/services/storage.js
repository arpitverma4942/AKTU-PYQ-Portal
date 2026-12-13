import { randomUUID } from 'node:crypto';
import cloudinary from '../config/cloudinary.js';

const options = { resource_type: 'raw', type: 'authenticated' };

export const isPdf = (file) =>
  file?.mimetype === 'application/pdf' && file.buffer.subarray(0, 5).toString() === '%PDF-';

export const uploadPdf = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ ...options, public_id: `aktu-pyq/${randomUUID()}.pdf` }, (error, result) => (error ? reject(error) : resolve(result)))
      .end(buffer);
  });

export const signedUrl = (publicId) =>
  cloudinary.utils.private_download_url(publicId, 'pdf', { resource_type: 'raw', type: 'authenticated' });

export const deletePdf = (publicId) => cloudinary.uploader.destroy(publicId, { ...options, invalidate: true });
