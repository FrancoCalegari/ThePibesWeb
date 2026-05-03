/**
 * ThePibes — Storage Service (Spider API Cloud Storage wrapper)
 */
const fetch = require('node-fetch');
const FormData = require('form-data');
const config = require('../config');

class StorageService {
  constructor() {
    this.base = config.API_BASE;
    this.key = config.API_KEY;
    this.projectId = config.STORAGE_PROJECT_ID;
  }

  headers(extra = {}) {
    return { 'X-API-KEY': this.key, ...extra };
  }

  async uploadFile(fileBuffer, filename, mimetype) {
    const form = new FormData();
    form.append('files', fileBuffer, { filename, contentType: mimetype });

    const res = await fetch(`${this.base}/storage/projects/${this.projectId}/files`, {
      method: 'POST',
      headers: this.headers(form.getHeaders()),
      body: form
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Storage upload error (${res.status}): ${text}`);
    }
    return res.json();
  }

  async listFiles() {
    const res = await fetch(`${this.base}/storage/projects/${this.projectId}/files`, {
      headers: this.headers()
    });
    if (!res.ok) throw new Error('Failed to list files');
    return res.json();
  }

  async getFileInfo(fileId) {
    const res = await fetch(`${this.base}/storage/files/${fileId}/info`, {
      headers: this.headers()
    });
    if (!res.ok) throw new Error('Failed to get file info');
    return res.json();
  }

  getFileUrl(fileId) {
    return `/api/files/${fileId}`;
  }

  async deleteFile(fileId) {
    const res = await fetch(`${this.base}/storage/files/${fileId}`, {
      method: 'DELETE',
      headers: this.headers()
    });
    if (!res.ok) throw new Error('Failed to delete file');
    return res.json();
  }
}

module.exports = new StorageService();
