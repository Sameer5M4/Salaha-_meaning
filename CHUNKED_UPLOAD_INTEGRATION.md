# Quick Integration Guide

## Server Setup

### 1. Enable Periodic Cleanup

Add this to your server startup file (e.g., [src/index.ts](src/index.ts) or [src/app.ts](src/app.ts)):

```typescript
import { startPeriodicCleanup } from './api/imam/chunk-upload.cleanup';

// After your server starts listening
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);

  // Start cleanup of expired uploads (runs every 6 hours)
  startPeriodicCleanup();
});
```

### 2. Routes Are Already Configured

The following routes are now available under `/imam`:

- `POST /chunked-upload/init` - Initialize upload
- `POST /chunked-upload/chunk` - Upload a chunk
- `POST /chunked-upload/finalize` - Finalize and process
- `GET /chunked-upload/status/:uploadSessionId` - Get status
- `POST /chunked-upload/cancel` - Cancel upload

All routes use `masjidAuth()` middleware (same as `/audio6`).

---

## Client Implementation

### Simple Upload Function (JavaScript/TypeScript)

```typescript
async function uploadAudio(file: File, prayerType: string, token: string) {
  const CHUNK_SIZE = 1 * 1024 * 1024; // 1MB
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

  // 1. Initialize
  const initRes = await fetch('/imam/chunked-upload/init', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      fileName: file.name,
      fileSize: file.size,
      totalChunks,
      mimeType: file.type,
      prayerType
    })
  });

  const { data: { uploadSessionId } } = await initRes.json();

  // 2. Upload chunks
  for (let i = 0; i < totalChunks; i++) {
    const start = i * CHUNK_SIZE;
    const end = Math.min(start + CHUNK_SIZE, file.size);
    const chunk = file.slice(start, end);

    const formData = new FormData();
    formData.append('uploadSessionId', uploadSessionId);
    formData.append('chunkIndex', String(i));
    formData.append('chunk', chunk);

    await fetch('/imam/chunked-upload/chunk', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });

    console.log(`Progress: ${((i + 1) / totalChunks * 100).toFixed(0)}%`);
  }

  // 3. Finalize
  const finalRes = await fetch('/imam/chunked-upload/finalize', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ uploadSessionId, prayerType })
  });

  return await finalRes.json();
}

// Usage
uploadAudio(audioFile, 'FAJR', authToken)
  .then(result => console.log('Success:', result.data))
  .catch(err => console.error('Error:', err));
```

---

## File Structure

New files created:

```
src/api/imam/
├── chunk-upload.interface.ts    # TypeScript interfaces
├── chunk-upload.model.ts         # MongoDB schema
├── chunk-upload.service.ts       # Business logic
├── chunk-upload.cleanup.ts       # Cleanup utilities
├── imam.controller.ts            # Added 5 new methods
└── imam.route.ts                 # Added 5 new routes
```

---

## Database Indexes

The ChunkUpload model automatically creates these indexes:

1. `uploadSessionId` (unique)
2. `masjidId`
3. `status`
4. `expiresAt` (TTL index - auto-deletes after 7 days)
5. Compound: `{ status: 1, expiresAt: 1 }`

No manual index creation needed!

---

## Key Features

✅ **Resume capability** - Upload can be resumed if interrupted
✅ **Progress tracking** - Real-time progress updates
✅ **Parallel uploads** - Upload multiple chunks simultaneously
✅ **Auto-cleanup** - Expired sessions cleaned every 6 hours
✅ **Same processing** - Uses same logic as `/audio4`
✅ **Credit system** - Checks credits before upload
✅ **Caching** - Detects duplicate audio/prayer combinations

---

## Testing

### Quick Test with cURL

```bash
# 1. Initialize
SESSION_ID=$(curl -X POST http://localhost:3000/imam/chunked-upload/init \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fileName":"test.m4a","fileSize":1048576,"totalChunks":1,"mimeType":"audio/mp4","prayerType":"TEST"}' \
  | jq -r '.data.uploadSessionId')

echo "Session ID: $SESSION_ID"

# 2. Upload chunk
curl -X POST http://localhost:3000/imam/chunked-upload/chunk \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "uploadSessionId=$SESSION_ID" \
  -F "chunkIndex=0" \
  -F "chunk=@test-audio.m4a"

# 3. Finalize
curl -X POST http://localhost:3000/imam/chunked-upload/finalize \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"uploadSessionId\":\"$SESSION_ID\",\"prayerType\":\"TEST\"}"
```

---

## Configuration

Default settings (can be modified in the code):

- **Chunk size limit**: 10MB per chunk
- **Total file limit**: 100MB
- **Max chunks**: 1000
- **Session expiry**: 24 hours
- **Cleanup interval**: 6 hours
- **Auto-delete after**: 7 days

---

## Migration from `/audio4`

The chunked upload API provides the **same functionality** as `/audio4` with better reliability:

| Before (`/audio4`) | After (Chunked) |
|-------------------|----------------|
| Single upload | Multiple chunks |
| No resume | Resume supported |
| No progress | Real-time progress |
| Memory spike | Memory efficient |

Both APIs coexist - use chunked for large files or poor networks.

---

## Troubleshooting

**Upload stuck at 99%?**
- Check status endpoint to see missing chunks
- Re-upload missing chunks

**Session expired?**
- Sessions expire after 24 hours
- Start a new session

**Out of credits?**
- Credits checked at initialization
- Ensure masjid has credits before starting

**Chunks not combining?**
- Ensure all chunks uploaded
- Check server logs for errors

---

## Next Steps

1. Add cleanup call to your server startup
2. Implement client-side upload logic
3. Test with small file first
4. Monitor logs during first uploads
5. Adjust chunk size based on network

For detailed examples and API reference, see [CHUNKED_UPLOAD_API.md](CHUNKED_UPLOAD_API.md).
