import { Translate } from '@google-cloud/translate/build/src/v2';

const translate = new Translate({ keyFilename: '../../../superapp-437406-c94fb0236bf6.json' });

/**
 * Example for translating text
 */
async function translateTextExample() {
    const text = 'Hello, world!';
    const target = 'ar';

    const [response] = await translate.translate(text, target);
    console.log(`Text: ${text}`);
    console.log(`Translation: ${response}`);
}

translateTextExample();
