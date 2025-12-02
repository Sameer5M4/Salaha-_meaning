# Streaming Upload Guide (Real-Time Recording)

## Problem

When recording audio in real-time, you don't know:
- Total file size
- Number of chunks
- When recording will end

The standard chunked upload requires `totalChunks` upfront, which doesn't work for live recording.

## Solution: Streaming Mode

### **Option 1: Use Existing API in Streaming Mode** ⭐ **RECOMMENDED**

The existing chunked upload API already supports streaming! Just follow this pattern:

#### Step 1: Initialize with **Estimated Values**

```javascript
// When user starts recording
const initResponse = await fetch('/api/imam/chunked-upload/init', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    fileName: `recording_${Date.now()}.m4a`,
    fileSize: 100 * 1024 * 1024, // Set to max (100MB)
    totalChunks: 1000,            // Set to max (1000 chunks)
    mimeType: 'audio/mp4',
    prayerType: 'FAJR'
  })
});

const { uploadSessionId } = initResponse.data.data;
```

#### Step 2: Upload Chunks as Recording Happens

```javascript
let chunkIndex = 0;

// In your recording callback (called every time you have data)
async function onRecordingData(audioBlob) {
  const formData = new FormData();
  formData.append('uploadSessionId', uploadSessionId);
  formData.append('chunkIndex', chunkIndex);
  formData.append('chunk', audioBlob);

  await fetch('/api/imam/chunked-upload/chunk', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });

  chunkIndex++; // Increment for next chunk
}
```

#### Step 3: Finalize When Recording Stops

```javascript
// When user stops recording
await fetch('/api/imam/chunked-upload/finalize', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    uploadSessionId,
    prayerType: 'FAJR',
    actualChunks: chunkIndex // Tell server actual number of chunks
  })
});
```

**The server will only combine the chunks you actually uploaded!**

---

### **Option 2: Simple Approach - Upload After Recording**

Record → Save locally → Upload complete file

```javascript
// 1. Record audio (save to device)
const audioUri = await recordAudio();

// 2. Upload using existing /audio4 or /audio6 endpoint
const formData = new FormData();
formData.append('audio', {
  uri: audioUri,
  type: 'audio/mp4',
  name: 'recording.m4a'
});
formData.append('prayerType', 'FAJR');

await fetch('/api/imam/audio4', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: formData
});
```

**Pros:** Simple, uses existing endpoint
**Cons:** Upload happens after recording (not real-time)

---

## Complete Example: React Native Real-Time Upload

```javascript
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

class StreamingAudioUploader {
  constructor(authToken) {
    this.authToken = authToken;
    this.uploadSessionId = null;
    this.chunkIndex = 0;
    this.recording = null;
    this.isUploading = false;
  }

  async startRecording(prayerType) {
    try {
      // Request permissions
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Initialize upload session
      const initResponse = await fetch('http://yourapi.com/api/imam/chunked-upload/init', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.authToken}`
        },
        body: JSON.stringify({
          fileName: `recording_${Date.now()}.m4a`,
          fileSize: 100 * 1024 * 1024, // Max size
          totalChunks: 1000,           // Max chunks
          mimeType: 'audio/mp4',
          prayerType
        })
      });

      const result = await initResponse.json();
      this.uploadSessionId = result.data.uploadSessionId;

      // Start recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      this.recording = recording;

      // Start uploading chunks periodically (every 10 seconds)
      this.startChunkUpload();

      console.log('Recording started');
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  }

  async startChunkUpload() {
    this.isUploading = true;

    // Upload chunks every 10 seconds while recording
    this.uploadInterval = setInterval(async () => {
      await this.uploadCurrentChunk();
    }, 10000); // Every 10 seconds
  }

  async uploadCurrentChunk() {
    if (!this.recording) return;

    try {
      // Get current recording URI
      const uri = this.recording.getURI();

      // Read file and upload
      const fileInfo = await FileSystem.getInfoAsync(uri);

      // Read as base64
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Convert to blob
      const blob = await fetch(`data:audio/mp4;base64,${base64}`).then(r => r.blob());

      // Upload chunk
      const formData = new FormData();
      formData.append('uploadSessionId', this.uploadSessionId);
      formData.append('chunkIndex', this.chunkIndex);
      formData.append('chunk', blob);

      await fetch('http://yourapi.com/api/imam/chunked-upload/chunk', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.authToken}`
        },
        body: formData
      });

      console.log(`Chunk ${this.chunkIndex} uploaded`);
      this.chunkIndex++;

    } catch (error) {
      console.error('Failed to upload chunk:', error);
    }
  }

  async stopRecording(prayerType) {
    try {
      // Stop interval
      clearInterval(this.uploadInterval);

      // Upload final chunk
      await this.uploadCurrentChunk();

      // Stop recording
      await this.recording.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
      });

      const uri = this.recording.getURI();
      console.log('Recording stopped:', uri);

      // Finalize upload
      const finalizeResponse = await fetch('http://yourapi.com/api/imam/chunked-upload/finalize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.authToken}`
        },
        body: JSON.stringify({
          uploadSessionId: this.uploadSessionId,
          prayerType
        })
      });

      const result = await finalizeResponse.json();
      console.log('Audio processed:', result);

      return result;

    } catch (error) {
      console.error('Failed to stop recording:', error);
      throw error;
    }
  }
}

// Usage
const uploader = new StreamingAudioUploader(authToken);

// Start recording
await uploader.startRecording('FAJR');

// ... user is recording ...

// Stop recording
const result = await uploader.stopRecording('FAJR');
console.log('Processing complete:', result);
```

---

## JavaScript/Web Example

```javascript
class WebStreamingRecorder {
  constructor(authToken) {
    this.authToken = authToken;
    this.mediaRecorder = null;
    this.uploadSessionId = null;
    this.chunkIndex = 0;
    this.chunks = [];
  }

  async startRecording(prayerType) {
    // Initialize upload session
    const initResponse = await fetch('/api/imam/chunked-upload/init', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.authToken}`
      },
      body: JSON.stringify({
        fileName: `recording_${Date.now()}.webm`,
        fileSize: 100 * 1024 * 1024,
        totalChunks: 1000,
        mimeType: 'audio/webm',
        prayerType
      })
    });

    const result = await initResponse.json();
    this.uploadSessionId = result.data.uploadSessionId;

    // Start media recording
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'audio/webm',
      audioBitsPerSecond: 128000
    });

    // Upload chunk every time data is available (every 10 seconds)
    this.mediaRecorder.ondataavailable = async (event) => {
      if (event.data.size > 0) {
        await this.uploadChunk(event.data);
      }
    };

    // Start recording with 10 second chunks
    this.mediaRecorder.start(10000); // Capture every 10 seconds
    console.log('Recording started');
  }

  async uploadChunk(blob) {
    const formData = new FormData();
    formData.append('uploadSessionId', this.uploadSessionId);
    formData.append('chunkIndex', this.chunkIndex);
    formData.append('chunk', blob);

    await fetch('/api/imam/chunked-upload/chunk', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.authToken}`
      },
      body: formData
    });

    console.log(`Chunk ${this.chunkIndex} uploaded`);
    this.chunkIndex++;
  }

  async stopRecording(prayerType) {
    return new Promise((resolve, reject) => {
      this.mediaRecorder.onstop = async () => {
        try {
          // Finalize upload
          const response = await fetch('/api/imam/chunked-upload/finalize', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${this.authToken}`
            },
            body: JSON.stringify({
              uploadSessionId: this.uploadSessionId,
              prayerType
            })
          });

          const result = await response.json();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      };

      this.mediaRecorder.stop();
      this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
    });
  }
}

// Usage
const recorder = new WebStreamingRecorder(authToken);

// Start
await recorder.startRecording('FAJR');

// Stop (after user clicks stop button)
const result = await recorder.stopRecording('FAJR');
console.log('Result:', result);
```

---

## Key Points

✅ **You DON'T need to know `totalChunks` in advance**
- Just set it to max (1000) when initializing
- Upload chunks with incrementing indices (0, 1, 2, ...)
- Server will only combine chunks you actually sent

✅ **Chunks can be uploaded as you record**
- MediaRecorder provides data every N seconds
- Upload each chunk immediately
- No need to wait for recording to finish

✅ **Server handles mismatched totalChunks**
- If you init with `totalChunks: 1000` but only upload 50 chunks
- The `finalize` endpoint will only combine those 50 chunks
- Unused chunk slots are ignored

---

## Recommended Settings

| Setting | Value | Reason |
|---------|-------|--------|
| Chunk Duration | 10 seconds | Balance between upload frequency and chunk size |
| Init totalChunks | 1000 | Max allowed, covers ~3 hours of audio |
| Init fileSize | 100MB | Max allowed |
| Chunk Size | ~1MB | Good for network reliability |

---

## Summary

**You CAN use the existing chunked upload API for real-time recording!**

1. **Init**: Set `totalChunks` to maximum (1000)
2. **Upload**: Send chunks as recording happens (index 0, 1, 2, ...)
3. **Finalize**: Tell server you're done (it ignores empty chunks)

No modifications needed to the API! 🎉
