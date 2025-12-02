# Real-Time Recording Upload - Simple Example

## The Problem You're Solving

```
❌ Old Way:
[Record Complete Audio] → [Save File] → [Upload File] → [Process]
                          ↑
                    User waits here

✅ New Way (Streaming):
[Record] → [Chunk 1] → [Upload Chunk 1] ┐
        → [Chunk 2] → [Upload Chunk 2] ├→ [Finalize] → [Process]
        → [Chunk 3] → [Upload Chunk 3] ┘
                                        ↑
                                No waiting!
```

---

## How It Works

### Step 1: Initialize (Tell server you're about to record)

```javascript
POST /api/imam/chunked-upload/init
{
  "fileName": "prayer_recording.m4a",
  "fileSize": 100000000,     // Set to MAX (100MB)
  "totalChunks": 1000,       // Set to MAX (1000)  ← YOU DON'T KNOW ACTUAL VALUE YET!
  "mimeType": "audio/mp4",
  "prayerType": "FAJR"
}

Response: { uploadSessionId: "abc-123-def" }
```

**Key Point:** You set `totalChunks` to the MAXIMUM (1000), not the actual amount you'll send.

---

### Step 2: Upload Chunks as Recording Happens

```javascript
// User presses "Start Recording"
let chunkIndex = 0;

// Every 10 seconds, your recorder gives you audio data
onRecordingData(audioBlob) {
  // Upload this chunk
  POST /api/imam/chunked-upload/chunk
  FormData:
    uploadSessionId: "abc-123-def"
    chunkIndex: chunkIndex    // 0, then 1, then 2, then 3...
    chunk: audioBlob          // The actual audio data

  chunkIndex++;  // Next chunk will be index 1, 2, 3...
}
```

**You're uploading AS you record!**

---

### Step 3: Finalize When User Stops Recording

```javascript
// User presses "Stop Recording"
POST /api/imam/chunked-upload/finalize
{
  "uploadSessionId": "abc-123-def",
  "prayerType": "FAJR"
}

// Server combines ONLY the chunks you actually uploaded
// If you uploaded chunks 0-49, server combines those 50 chunks
// Chunks 50-999 are ignored (never uploaded)
```

---

## Complete React Native Example

```javascript
import { Audio } from 'expo-av';

let uploadSessionId = null;
let chunkIndex = 0;
let recording = null;

// 1. Start Recording
async function startRecording() {
  // Initialize session
  const response = await fetch('http://yourapi.com/api/imam/chunked-upload/init', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      fileName: `prayer_${Date.now()}.m4a`,
      fileSize: 100 * 1024 * 1024,  // 100MB max
      totalChunks: 1000,             // 1000 max
      mimeType: 'audio/mp4',
      prayerType: 'FAJR'
    })
  });

  const result = await response.json();
  uploadSessionId = result.data.uploadSessionId;

  // Start recording
  const { recording: rec } = await Audio.Recording.createAsync(
    Audio.RecordingOptionsPresets.HIGH_QUALITY
  );
  recording = rec;

  // Upload chunks every 10 seconds
  setInterval(uploadCurrentChunk, 10000);
}

// 2. Upload Chunk Function
async function uploadCurrentChunk() {
  // Get current recording data (this is simplified)
  const uri = recording.getURI();
  const blob = await uriToBlob(uri);

  const formData = new FormData();
  formData.append('uploadSessionId', uploadSessionId);
  formData.append('chunkIndex', chunkIndex);
  formData.append('chunk', blob);

  await fetch('http://yourapi.com/api/imam/chunked-upload/chunk', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });

  console.log(`Uploaded chunk ${chunkIndex}`);
  chunkIndex++;
}

// 3. Stop Recording
async function stopRecording() {
  // Stop recording
  await recording.stopAndUnloadAsync();

  // Finalize upload
  const response = await fetch('http://yourapi.com/api/imam/chunked-upload/finalize', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      uploadSessionId: uploadSessionId,
      prayerType: 'FAJR'
    })
  });

  const result = await response.json();
  console.log('Processing complete!', result);
}
```

---

## Visual Timeline

```
Time    Recording   Upload      Chunk Index
0s      START       Init        -
10s     Recording   Upload      0
20s     Recording   Upload      1
30s     Recording   Upload      2
40s     Recording   Upload      3
50s     STOP        Finalize    -

Result: Server combines chunks 0-3 (ignores 4-999)
```

---

## Q&A

**Q: What if I said `totalChunks: 1000` but only upload 50 chunks?**
A: That's fine! The server only combines the chunks you actually uploaded (0-49). Chunks 50-999 don't exist, so they're ignored.

**Q: Do I need to calculate the exact totalChunks before starting?**
A: No! Just set it to the maximum (1000). The server figures out the actual number based on what you uploaded.

**Q: Can I upload chunks out of order?**
A: Yes! You can upload chunk 5 before chunk 3. The server sorts them when combining.

**Q: What if upload fails?**
A: Use the status endpoint to see which chunks are missing, then re-upload just those chunks.

---

## Summary

**The existing API already supports streaming!**

1. **Init** with `totalChunks: 1000` (max)
2. **Upload** chunks with index 0, 1, 2, 3... as you record
3. **Finalize** when done - server combines actual chunks uploaded

**You don't need to know the exact number of chunks in advance!** 🎉
