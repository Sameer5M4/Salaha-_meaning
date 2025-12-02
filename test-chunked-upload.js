/**
 * Test script for Chunked Upload API
 *
 * This script tests all chunked upload endpoints:
 * 1. Initialize upload session
 * 2. Upload chunks
 * 3. Get status
 * 4. Finalize upload
 *
 * MODES:
 * 1. Regular Mode (default):
 *    - Simulates uploading a pre-recorded file
 *    - Knows exact totalChunks upfront
 *    - Usage: node test-chunked-upload.js
 *
 * 2. Streaming Mode:
 *    - Simulates real-time recording
 *    - Sets totalChunks to MAX (1000)
 *    - Only uploads actual chunks recorded
 *    - Usage: node test-chunked-upload.js --streaming
 *
 * Configuration is hardcoded in the file (lines 26-28):
 * - SERVER_URL
 * - AUTH_TOKEN
 * - AUDIO_FILE_PATH
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

// Configuration
const CHUNK_SIZE = 1 * 1024 * 1024; // 1MB chunks
const args = process.argv.slice(2);

// Parse command line arguments
const STREAMING_MODE = args.includes('--streaming');

const SERVER_URL = "http://localhost:5022";
const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhIjoiVTJGc2RHVmtYMStDVldidHRJTUpqcGx3SktaVnFQR2VXTktGU1RXazZKRUduNEVzY3FrRDhtK2swUVgxRWdSL1drRWxheTAxS2RFZVBaV1BPcTlUdXB0Q054cWpjYzBoMGczbHBSaldTNTNkcXZYT1Z6QVIxU045SXNTOWY2eFIiLCJpYXQiOjE3NjQyNTQxMTMsImV4cCI6MTc2NDQyNjkxM30.-yZ2wBHj8S7SID-2iosPs40bNdy6qsivn1YZ9D-5bOI";
const AUDIO_FILE_PATH = "saad_3.mp3"

// Helper function to make HTTP requests
function makeRequest(url, options, body = null) {
    return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const isHttps = urlObj.protocol === 'https:';
        const client = isHttps ? https : http;

        const req = client.request(url, options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    resolve({ statusCode: res.statusCode, data: parsed });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, data: data });
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        if (body) {
            if (typeof body === 'string') {
                req.write(body);
            } else if (Buffer.isBuffer(body)) {
                req.write(body);
            }
        }

        req.end();
    });
}

// Helper to create multipart form data
function createMultipartBody(fields, file = null) {
    const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
    let body = '';

    // Add fields
    for (const [key, value] of Object.entries(fields)) {
        body += `--${boundary}\r\n`;
        body += `Content-Disposition: form-data; name="${key}"\r\n\r\n`;
        body += `${value}\r\n`;
    }

    // Add file if provided
    if (file) {
        body += `--${boundary}\r\n`;
        body += `Content-Disposition: form-data; name="chunk"; filename="chunk.bin"\r\n`;
        body += `Content-Type: application/octet-stream\r\n\r\n`;
        const bodyBuffer = Buffer.concat([
            Buffer.from(body, 'utf8'),
            file,
            Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8')
        ]);
        return { body: bodyBuffer, boundary };
    }

    body += `--${boundary}--\r\n`;
    return { body: Buffer.from(body, 'utf8'), boundary };
}

async function testChunkedUpload() {
    console.log('🧪 Starting Chunked Upload API Test\n');
    console.log('Configuration:');
    console.log(`  Server: ${SERVER_URL}`);
    console.log(`  Audio File: ${AUDIO_FILE_PATH}`);
    console.log(`  Chunk Size: ${CHUNK_SIZE / 1024 / 1024}MB`);
    console.log(`  Mode: ${STREAMING_MODE ? 'STREAMING (simulates real-time recording)' : 'REGULAR (pre-recorded file)'}\n`);

    try {
        // Check if file exists
        if (!fs.existsSync(AUDIO_FILE_PATH)) {
            throw new Error(`Audio file not found: ${AUDIO_FILE_PATH}`);
        }

        const fileStats = fs.statSync(AUDIO_FILE_PATH);
        const fileSize = fileStats.size;
        const fileName = path.basename(AUDIO_FILE_PATH);
        const actualTotalChunks = Math.ceil(fileSize / CHUNK_SIZE);

        console.log(`📁 File Info:`);
        console.log(`  Size: ${(fileSize / 1024 / 1024).toFixed(2)}MB`);
        console.log(`  Actual Chunks: ${actualTotalChunks}\n`);

        // Step 1: Initialize upload session
        console.log('📤 Step 1: Initialize upload session...');

        let initPayload;
        if (STREAMING_MODE) {
            // Streaming mode: Set to max values (simulates not knowing final size)
            initPayload = {
                fileName: fileName,
                fileSize: 100 * 1024 * 1024,  // Max: 100MB
                totalChunks: 1000,            // Max: 1000 chunks
                mimeType: 'audio/mp3',
                prayerType: 'TEST'
            };
            console.log(`  Using STREAMING mode: totalChunks set to MAX (1000)`);
        } else {
            // Regular mode: Set to exact values (pre-recorded file)
            initPayload = {
                fileName: fileName,
                fileSize: fileSize,
                totalChunks: actualTotalChunks,
                mimeType: 'audio/mp3',
                prayerType: 'TEST'
            };
            console.log(`  Using REGULAR mode: totalChunks set to EXACT (${actualTotalChunks})`);
        }

        const initResponse = await makeRequest(
            `${SERVER_URL}/api/imam/chunked-upload/init`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${AUTH_TOKEN}`
                }
            },
            JSON.stringify(initPayload)
        );

        if (initResponse.statusCode !== 200) {
            throw new Error(`Init failed: ${JSON.stringify(initResponse.data, null, 2)}`);
        }

        const uploadSessionId = initResponse.data.data.uploadSessionId;
        console.log(`✅ Session initialized: ${uploadSessionId}\n`);

        // Step 2: Upload chunks
        console.log('📤 Step 2: Upload chunks...');
        const fileBuffer = fs.readFileSync(AUDIO_FILE_PATH);

        // Upload only the actual chunks (not the max totalChunks)
        for (let i = 0; i < actualTotalChunks; i++) {
            const start = i * CHUNK_SIZE;
            const end = Math.min(start + CHUNK_SIZE, fileSize);
            const chunk = fileBuffer.slice(start, end);

            const { body, boundary } = createMultipartBody(
                {
                    uploadSessionId: uploadSessionId,
                    chunkIndex: i.toString()
                },
                chunk
            );

            const chunkResponse = await makeRequest(
                `${SERVER_URL}/api/imam/chunked-upload/chunk`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': `multipart/form-data; boundary=${boundary}`,
                        'Authorization': `Bearer ${AUTH_TOKEN}`,
                        'Content-Length': body.length
                    }
                },
                body
            );

            if (chunkResponse.statusCode !== 200) {
                throw new Error(`Chunk ${i} upload failed: ${JSON.stringify(chunkResponse.data, null, 2)}`);
            }

            const progress = ((i + 1) / actualTotalChunks * 100).toFixed(0);
            console.log(`  ✅ Chunk ${i + 1}/${actualTotalChunks} uploaded (${progress}%)`);

            // Simulate streaming delay (only in streaming mode)
            if (STREAMING_MODE && i < actualTotalChunks - 1) {
                await new Promise(resolve => setTimeout(resolve, 100)); // 100ms delay
            }
        }

        console.log('✅ All chunks uploaded!\n');

        // Step 3: Get upload status
        console.log('📊 Step 3: Get upload status...');
        const statusResponse = await makeRequest(
            `${SERVER_URL}/api/imam/chunked-upload/status/${uploadSessionId}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${AUTH_TOKEN}`
                }
            }
        );

        if (statusResponse.statusCode !== 200) {
            throw new Error(`Status check failed: ${JSON.stringify(statusResponse.data, null, 2)}`);
        }

        console.log(`✅ Upload Status:`);
        console.log(`  Status: ${statusResponse.data.data.status}`);
        console.log(`  Received: ${statusResponse.data.data.receivedChunks}/${statusResponse.data.data.totalChunks}`);
        console.log(`  Complete: ${statusResponse.data.data.isComplete}\n`);

        // Step 4: Finalize upload
        console.log('🎬 Step 4: Finalize upload (this may take a while - processing audio)...');
        const finalizePayload = {
            uploadSessionId: uploadSessionId,
            prayerType: 'TEST'
        };

        const finalizeResponse = await makeRequest(
            `${SERVER_URL}/api/imam/chunked-upload/finalize`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${AUTH_TOKEN}`
                }
            },
            JSON.stringify(finalizePayload)
        );

        if (finalizeResponse.statusCode !== 200) {
            throw new Error(`Finalize failed: ${JSON.stringify(finalizeResponse.data, null, 2)}`);
        }

        console.log('✅ Audio processed successfully!\n');
        console.log('📋 Result:');
        console.log(JSON.stringify(finalizeResponse.data.data, null, 2));

        console.log('\n' + '='.repeat(60));
        console.log('✅ All tests passed! 🎉');
        console.log('='.repeat(60));

        if (STREAMING_MODE) {
            console.log('\n📝 Streaming Mode Summary:');
            console.log(`  • Initialized with totalChunks: 1000 (MAX)`);
            console.log(`  • Actually uploaded: ${actualTotalChunks} chunks`);
            console.log(`  • Server combined: ${actualTotalChunks} chunks`);
            console.log(`  • Unused chunk slots (${1000 - actualTotalChunks}) were ignored`);
            console.log('\n✨ This simulates real-time recording where you don\'t know');
            console.log('   the final number of chunks until recording stops!');
        } else {
            console.log('\n📝 Regular Mode Summary:');
            console.log(`  • Initialized with exact totalChunks: ${actualTotalChunks}`);
            console.log(`  • Uploaded all ${actualTotalChunks} chunks`);
            console.log(`  • Server combined all chunks`);
            console.log('\n✨ This is for pre-recorded files where you know');
            console.log('   the exact file size and chunk count.');
        }

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        process.exit(1);
    }
}

// Run the test
testChunkedUpload();
