import { WEBDAV_CONFIG } from '../config';
import { Buffer } from 'buffer';

if (typeof Buffer === 'undefined') {
    global.Buffer = require('buffer').Buffer;
}

export const getWebDAVAuthHeader = () => {
    if (!WEBDAV_CONFIG.username || !WEBDAV_CONFIG.password) {
        return null;
    }
    const credentials = `${WEBDAV_CONFIG.username}:${WEBDAV_CONFIG.password}`;
    const encodedCredentials = Buffer.from(credentials).toString('base64');
    return {
        'Authorization': `Basic ${encodedCredentials}`,
    };
};

export const uploadImageToWebDAV = async (localUri, options = {}) => {
    try {
        if (!WEBDAV_CONFIG.url || WEBDAV_CONFIG.url === 'YOUR_WEBDAV_URL') {
            throw new Error('WebDAV configuration is missing. Please check src/config.js');
        }

        const { customFilename, folder = '' } = options;

        let filename;
        if (customFilename) {
            filename = customFilename;
        } else {
            filename = `avatar_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
        }

        const folderPath = folder && !folder.endsWith('/') ? `${folder}/` : folder;

        const baseUrl = WEBDAV_CONFIG.url.replace(/\/$/, '');
        const remoteUrl = `${baseUrl}/${folderPath}${filename}`;

        const authHeader = getWebDAVAuthHeader();

        if (folder) {
            const folderUrl = `${baseUrl}/${folder}`;
            try {
                const mkcolResponse = await fetch(folderUrl, {
                    method: 'MKCOL',
                    headers: authHeader,
                });

                if (!mkcolResponse.ok && mkcolResponse.status !== 405 && mkcolResponse.status !== 301) {
                    console.log(`MKCOL failed with ${mkcolResponse.status}, attempting upload anyway.`);
                }
            } catch (e) {
                console.log('MKCOL error:', e);
            }
        }

        const response = await fetch(localUri);
        const blob = await response.blob();

        const uploadResponse = await fetch(remoteUrl, {
            method: 'PUT',
            headers: {
                ...authHeader,
                'Content-Type': 'image/jpeg',
            },
            body: blob,
        });

        if (!uploadResponse.ok) {
            throw new Error(`WebDAV upload failed: ${uploadResponse.status} ${uploadResponse.statusText}`);
        }

        return remoteUrl;

    } catch (error) {
        console.error('WebDAV Upload Error:', error);
        throw error;
    }
};
