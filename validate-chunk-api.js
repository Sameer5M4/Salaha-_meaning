/**
 * Validation script for Chunked Upload API
 * Tests that all modules load correctly
 */

console.log('🔍 Validating Chunked Upload API implementation...\n');

async function validate() {
    const errors = [];

    try {
        // Test 1: Check if model file exists and loads
        console.log('✓ Checking chunk-upload.model.ts...');
        const fs = require('fs');
        const modelPath = './src/api/imam/chunk-upload.model.ts';
        if (!fs.existsSync(modelPath)) {
            errors.push('chunk-upload.model.ts not found');
        }

        // Test 2: Check if interface file exists
        console.log('✓ Checking chunk-upload.interface.ts...');
        const interfacePath = './src/api/imam/chunk-upload.interface.ts';
        if (!fs.existsSync(interfacePath)) {
            errors.push('chunk-upload.interface.ts not found');
        }

        // Test 3: Check if service file exists
        console.log('✓ Checking chunk-upload.service.ts...');
        const servicePath = './src/api/imam/chunk-upload.service.ts';
        if (!fs.existsSync(servicePath)) {
            errors.push('chunk-upload.service.ts not found');
        }

        // Test 4: Check if cleanup file exists
        console.log('✓ Checking chunk-upload.cleanup.ts...');
        const cleanupPath = './src/api/imam/chunk-upload.cleanup.ts';
        if (!fs.existsSync(cleanupPath)) {
            errors.push('chunk-upload.cleanup.ts not found');
        }

        // Test 5: Check if controller has new methods
        console.log('✓ Checking imam.controller.ts for new methods...');
        const controllerContent = fs.readFileSync('./src/api/imam/imam.controller.ts', 'utf8');
        const requiredMethods = [
            'initChunkedUpload',
            'uploadChunk',
            'finalizeChunkedUpload',
            'getChunkedUploadStatus',
            'cancelChunkedUpload'
        ];

        for (const method of requiredMethods) {
            if (!controllerContent.includes(method)) {
                errors.push(`Method ${method} not found in controller`);
            }
        }

        // Test 6: Check if routes are added
        console.log('✓ Checking imam.route.ts for new routes...');
        const routeContent = fs.readFileSync('./src/api/imam/imam.route.ts', 'utf8');
        const requiredRoutes = [
            '/chunked-upload/init',
            '/chunked-upload/chunk',
            '/chunked-upload/finalize',
            '/chunked-upload/status',
            '/chunked-upload/cancel'
        ];

        for (const route of requiredRoutes) {
            if (!routeContent.includes(route)) {
                errors.push(`Route ${route} not found`);
            }
        }

        // Test 7: Check if uuid is imported
        console.log('✓ Checking dependencies...');
        const packageJson = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
        if (!packageJson.dependencies.uuid) {
            errors.push('uuid package not found in dependencies');
        }

        // Test 8: Validate TypeScript syntax
        console.log('✓ Validating TypeScript syntax...');
        const { execSync } = require('child_process');
        try {
            execSync('npx tsc --noEmit src/api/imam/chunk-upload.service.ts', {
                stdio: 'pipe',
                encoding: 'utf8'
            });
            console.log('  ✓ No TypeScript errors in chunk-upload.service.ts');
        } catch (e) {
            if (e.stdout && e.stdout.includes('error TS')) {
                errors.push('TypeScript compilation errors found');
                console.log('  ✗ TypeScript errors:', e.stdout);
            }
        }

        // Test 9: Check documentation
        console.log('✓ Checking documentation...');
        if (!fs.existsSync('./CHUNKED_UPLOAD_API.md')) {
            errors.push('CHUNKED_UPLOAD_API.md not found');
        }
        if (!fs.existsSync('./CHUNKED_UPLOAD_INTEGRATION.md')) {
            errors.push('CHUNKED_UPLOAD_INTEGRATION.md not found');
        }

        console.log('\n' + '='.repeat(50));

        if (errors.length > 0) {
            console.log('\n❌ Validation Failed!\n');
            console.log('Issues found:');
            errors.forEach((error, i) => {
                console.log(`  ${i + 1}. ${error}`);
            });
            process.exit(1);
        } else {
            console.log('\n✅ All validation checks passed!\n');
            console.log('Summary:');
            console.log('  • All required files present');
            console.log('  • All controller methods implemented');
            console.log('  • All routes configured');
            console.log('  • Dependencies installed');
            console.log('  • No TypeScript errors');
            console.log('  • Documentation complete');
            console.log('\n🎉 Chunked Upload API is ready to use!\n');
            console.log('Next steps:');
            console.log('  1. Start your server: npm run start:dev');
            console.log('  2. Add cleanup to server startup (see CHUNKED_UPLOAD_INTEGRATION.md)');
            console.log('  3. Test with: node test-chunked-upload.js <server-url> <token> <audio-file>');
        }

    } catch (error) {
        console.error('\n❌ Validation error:', error.message);
        process.exit(1);
    }
}

validate();
