# Chunked Upload API Documentation

## Overview

The Chunked Upload API allows clients to upload large audio files in smaller chunks, making it more reliable for slow or unstable internet connections. This API provides:

- **Resume capability**: If upload fails, you can resume from where it stopped
- **Progress tracking**: Monitor upload progress in real-time
- **Reliability**: Better handling of network interruptions
- **Same processing**: Uses the same audio processing logic as `/audio4`

## API Endpoints

### 1. Initialize Upload Session

**Endpoint:** `POST /imam/chunked-upload/init`

**Authentication:** Required (masjidAuth)

**Request Body:**
```json
{
  "fileName": "fajr-prayer.m4a",
  "fileSize": 52428800,
  "totalChunks": 50,
  "mimeType": "audio/mp4",
  "prayerType": "FAJR"
}
```

**Response:**
```json
{
  "message": "Upload session initialized successfully",
  "success": true,
  "statusCode": 200,
  "count": 1,
  "data": {
    "uploadSessionId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "expiresAt": "2025-11-28T17:00:00.000Z"
  }
}
```

**Field Descriptions:**
- `fileName`: Original filename (will be sanitized on server)
- `fileSize`: Total file size in bytes (max 100MB)
- `totalChunks`: Number of chunks you'll upload (1-1000)
- `mimeType`: Audio MIME type
- `prayerType`: One of: FAJR, MAGHRIB, ISHA, JUMA, TEST

---

### 2. Upload Chunk

**Endpoint:** `POST /imam/chunked-upload/chunk`

**Authentication:** Required (masjidAuth)

**Content-Type:** `multipart/form-data`

**Request Body:**
```
uploadSessionId: "f47ac10b-58cc-4372-a567-0e02b2c3d479"
chunkIndex: 0
chunk: <binary data> (form-data file field)
```

**Response:**
```json
{
  "message": "Chunk uploaded successfully",
  "success": true,
  "statusCode": 200,
  "count": 1,
  "data": {
    "received": 1,
    "total": 50,
    "isComplete": false
  }
}
```

**Notes:**
- `chunkIndex` starts from 0
- Maximum chunk size: 10MB
- Chunks can be uploaded in any order
- Chunks can be uploaded in parallel for faster upload

---

### 3. Get Upload Status

**Endpoint:** `GET /imam/chunked-upload/status/:uploadSessionId`

**Authentication:** Required (masjidAuth)

**Response:**
```json
{
  "message": "Upload status retrieved successfully",
  "success": true,
  "statusCode": 200,
  "count": 1,
  "data": {
    "status": "uploading",
    "receivedChunks": 25,
    "totalChunks": 50,
    "missingChunks": [26, 27, 28, ...],
    "isComplete": false,
    "expiresAt": "2025-11-28T17:00:00.000Z"
  }
}
```

**Status Values:**
- `uploading`: Currently receiving chunks
- `combining`: Combining chunks into final file
- `completed`: Successfully processed
- `failed`: Upload failed
- `expired`: Session expired

---

### 4. Finalize Upload

**Endpoint:** `POST /imam/chunked-upload/finalize`

**Authentication:** Required (masjidAuth)

**Request Body:**
```json
{
  "uploadSessionId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "prayerType": "FAJR"
}
```

**Response:**
```json
{
  "message": "Audio processed successfully",
  "success": true,
  "statusCode": 200,
  "count": 1,
  "data": {
    "_id": "684aa25e6cc300866d3efe57",
    "masjidId": "9763034422",
    "audioPath": "uploads/9763034422/2025-11-27/fajr-prayer.m4a",
    "transcript": "...",
    "salahMeaning": [...],
    "rakat": [...],
    "prayerType": "FAJR"
  }
}
```

**Notes:**
- All chunks must be uploaded before calling finalize
- This combines chunks and processes audio (transcription + analysis)
- Same processing logic as `/audio4` endpoint
- Deducts 1 credit from masjid account

---

### 5. Cancel Upload

**Endpoint:** `POST /imam/chunked-upload/cancel`

**Authentication:** Required (masjidAuth)

**Request Body:**
```json
{
  "uploadSessionId": "f47ac10b-58cc-4372-a567-0e02b2c3d479"
}
```

**Response:**
```json
{
  "message": "Upload cancelled successfully",
  "success": true,
  "statusCode": 200,
  "count": 1,
  "data": null
}
```

---

## Client Implementation Example (JavaScript)

### Full Upload Flow

```javascript
const CHUNK_SIZE = 1 * 1024 * 1024; // 1MB chunks
const API_BASE = 'https://your-api.com/imam';
const AUTH_TOKEN = 'your-jwt-token';

async function uploadAudioInChunks(audioFile, prayerType) {
  try {
    // Step 1: Calculate chunks
    const totalChunks = Math.ceil(audioFile.size / CHUNK_SIZE);

    // Step 2: Initialize upload session
    const initResponse = await fetch(`${API_BASE}/chunked-upload/init`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`
      },
      body: JSON.stringify({
        fileName: audioFile.name,
        fileSize: audioFile.size,
        totalChunks: totalChunks,
        mimeType: audioFile.type,
        prayerType: prayerType
      })
    });

    const { data: { uploadSessionId } } = await initResponse.json();
    console.log('Upload session created:', uploadSessionId);

    // Step 3: Upload chunks
    const uploadPromises = [];
    for (let i = 0; i < totalChunks; i++) {
      const start = i * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, audioFile.size);
      const chunk = audioFile.slice(start, end);

      const formData = new FormData();
      formData.append('uploadSessionId', uploadSessionId);
      formData.append('chunkIndex', i.toString());
      formData.append('chunk', chunk);

      // Upload chunks in parallel (max 3 at a time)
      const promise = fetch(`${API_BASE}/chunked-upload/chunk`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${AUTH_TOKEN}`
        },
        body: formData
      }).then(res => res.json())
        .then(result => {
          console.log(`Chunk ${i + 1}/${totalChunks} uploaded`);
          // Update progress UI here
          updateProgress(result.data.received, result.data.total);
          return result;
        });

      uploadPromises.push(promise);

      // Limit parallel uploads to 3
      if (uploadPromises.length >= 3) {
        await Promise.race(uploadPromises);
        uploadPromises.splice(
          uploadPromises.findIndex(p => p.status === 'fulfilled'),
          1
        );
      }
    }

    // Wait for all chunks to complete
    await Promise.all(uploadPromises);
    console.log('All chunks uploaded!');

    // Step 4: Finalize upload
    const finalizeResponse = await fetch(`${API_BASE}/chunked-upload/finalize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`
      },
      body: JSON.stringify({
        uploadSessionId: uploadSessionId,
        prayerType: prayerType
      })
    });

    const finalResult = await finalizeResponse.json();
    console.log('Audio processed successfully:', finalResult.data);

    return finalResult.data;

  } catch (error) {
    console.error('Upload failed:', error);
    throw error;
  }
}

function updateProgress(received, total) {
  const percentage = Math.round((received / total) * 100);
  console.log(`Progress: ${percentage}%`);
  // Update your progress bar here
}

// Usage
const fileInput = document.getElementById('audioFile');
const file = fileInput.files[0];
uploadAudioInChunks(file, 'FAJR')
  .then(result => console.log('Success!', result))
  .catch(err => console.error('Error:', err));
```

### Resume Interrupted Upload

```javascript
async function resumeUpload(uploadSessionId, audioFile, prayerType) {
  try {
    // Get current status
    const statusResponse = await fetch(
      `${API_BASE}/chunked-upload/status/${uploadSessionId}`,
      {
        headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }
      }
    );

    const { data: status } = await statusResponse.json();

    if (status.isComplete) {
      console.log('Upload already complete, finalizing...');
      return await finalizeUpload(uploadSessionId, prayerType);
    }

    console.log(`Resuming upload: ${status.receivedChunks}/${status.totalChunks} chunks received`);
    console.log('Missing chunks:', status.missingChunks);

    // Upload only missing chunks
    for (const chunkIndex of status.missingChunks) {
      const start = chunkIndex * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, audioFile.size);
      const chunk = audioFile.slice(start, end);

      const formData = new FormData();
      formData.append('uploadSessionId', uploadSessionId);
      formData.append('chunkIndex', chunkIndex.toString());
      formData.append('chunk', chunk);

      await fetch(`${API_BASE}/chunked-upload/chunk`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
        body: formData
      });

      console.log(`Chunk ${chunkIndex} uploaded`);
    }

    // Finalize
    return await finalizeUpload(uploadSessionId, prayerType);

  } catch (error) {
    console.error('Resume failed:', error);
    throw error;
  }
}

async function finalizeUpload(uploadSessionId, prayerType) {
  const response = await fetch(`${API_BASE}/chunked-upload/finalize`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${AUTH_TOKEN}`
    },
    body: JSON.stringify({ uploadSessionId, prayerType })
  });

  return await response.json();
}
```

---

## React Native Example

```javascript
import * as FileSystem from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';

const CHUNK_SIZE = 1 * 1024 * 1024; // 1MB

async function uploadAudioChunked(uri, prayerType) {
  try {
    // Get file info
    const fileInfo = await FileSystem.getInfoAsync(uri);
    const fileName = uri.split('/').pop();
    const totalChunks = Math.ceil(fileInfo.size / CHUNK_SIZE);

    // Initialize session
    const initResponse = await fetch(`${API_BASE}/chunked-upload/init`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`
      },
      body: JSON.stringify({
        fileName,
        fileSize: fileInfo.size,
        totalChunks,
        mimeType: 'audio/mp4',
        prayerType
      })
    });

    const { data: { uploadSessionId } } = await initResponse.json();

    // Upload chunks
    for (let i = 0; i < totalChunks; i++) {
      const start = i * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, fileInfo.size);

      // Read chunk from file
      const chunk = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
        position: start,
        length: end - start
      });

      // Upload chunk
      await FileSystem.uploadAsync(
        `${API_BASE}/chunked-upload/chunk`,
        uri,
        {
          httpMethod: 'POST',
          uploadType: FileSystem.FileSystemUploadType.MULTIPART,
          fieldName: 'chunk',
          headers: {
            'Authorization': `Bearer ${AUTH_TOKEN}`
          },
          parameters: {
            uploadSessionId,
            chunkIndex: i.toString()
          }
        }
      );

      console.log(`Uploaded chunk ${i + 1}/${totalChunks}`);
    }

    // Finalize
    const finalizeResponse = await fetch(`${API_BASE}/chunked-upload/finalize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`
      },
      body: JSON.stringify({ uploadSessionId, prayerType })
    });

    return await finalizeResponse.json();

  } catch (error) {
    console.error('Upload failed:', error);
    throw error;
  }
}
```

---

## Error Handling

### Common Error Responses

**Missing Chunks:**
```json
{
  "message": "Upload incomplete: 45/50 chunks received",
  "success": false,
  "statusCode": 400,
  "data": {
    "received": 45,
    "total": 50,
    "missing": [12, 23, 34, 45, 46]
  }
}
```

**Insufficient Credits:**
```json
{
  "message": "Insufficient credits to upload audio",
  "success": false,
  "statusCode": 400,
  "data": null
}
```

**Session Expired:**
```json
{
  "message": "Upload session has expired",
  "success": false,
  "statusCode": 404,
  "data": null
}
```

---

## Best Practices

1. **Chunk Size:**
   - Recommended: 1-5 MB per chunk
   - Smaller chunks: More reliable on poor networks
   - Larger chunks: Faster on good networks

2. **Parallel Uploads:**
   - Upload 3-5 chunks in parallel for optimal speed
   - Don't exceed server capacity

3. **Progress Tracking:**
   - Update UI after each chunk upload
   - Show percentage and ETA

4. **Error Recovery:**
   - Store `uploadSessionId` locally
   - On failure, use status endpoint to resume
   - Implement retry logic for failed chunks

5. **Session Expiry:**
   - Sessions expire after 24 hours
   - Complete uploads within this time
   - Automatically cleaned up after 7 days

6. **Memory Management:**
   - Don't load entire file into memory
   - Process chunks one at a time
   - Clean up chunk data after upload

---

## Server-Side Setup

To enable the cleanup mechanism, add this to your server startup code (e.g., `index.ts` or `app.ts`):

```typescript
import { startPeriodicCleanup } from './api/imam/chunk-upload.cleanup';

// Start your server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);

  // Start periodic cleanup of expired uploads
  startPeriodicCleanup();
});
```

---

## Comparison with Regular Upload

| Feature | Regular Upload (`/audio4`) | Chunked Upload |
|---------|---------------------------|----------------|
| Max file size | 100MB | 100MB |
| Resume capability | ❌ No | ✅ Yes |
| Progress tracking | ❌ No | ✅ Yes |
| Network reliability | Low | High |
| Parallel uploads | ❌ No | ✅ Yes |
| Overhead | Low | Medium |
| Best for | Fast, stable networks | Slow, unstable networks |

---

## Testing

### cURL Examples

**1. Initialize:**
```bash
curl -X POST https://your-api.com/imam/chunked-upload/init \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fileName": "test.m4a",
    "fileSize": 5242880,
    "totalChunks": 5,
    "mimeType": "audio/mp4",
    "prayerType": "TEST"
  }'
```

**2. Upload Chunk:**
```bash
curl -X POST https://your-api.com/imam/chunked-upload/chunk \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "uploadSessionId=YOUR_SESSION_ID" \
  -F "chunkIndex=0" \
  -F "chunk=@chunk_0.bin"
```

**3. Get Status:**
```bash
curl -X GET https://your-api.com/imam/chunked-upload/status/YOUR_SESSION_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**4. Finalize:**
```bash
curl -X POST https://your-api.com/imam/chunked-upload/finalize \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "uploadSessionId": "YOUR_SESSION_ID",
    "prayerType": "TEST"
  }'
```

---

## FAQ

**Q: What happens if my upload is interrupted?**
A: Use the status endpoint to get missing chunks, then upload only those chunks.

**Q: Can I upload chunks in any order?**
A: Yes, chunks can be uploaded in any order.

**Q: How long do upload sessions last?**
A: Sessions expire after 24 hours. Complete your upload within this time.

**Q: Are chunks automatically cleaned up?**
A: Yes, completed/expired sessions are cleaned up every 6 hours.

**Q: Can I upload multiple files simultaneously?**
A: Yes, each file gets its own unique upload session ID.

**Q: What's the optimal chunk size?**
A: 1-5 MB works well for most networks. Adjust based on your network quality.
