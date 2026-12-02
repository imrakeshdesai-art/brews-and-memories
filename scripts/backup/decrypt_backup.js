/**
 * THE MORAS CAFE — Production Database Backup Decryption Utility
 *
 * Algorithm: AES-256-GCM (Authenticated Decryption)
 * Enforces:
 *  - Header validation (Magic bytes "TMCB", Version 0x01)
 *  - Extraction of unique 12-byte IV and 16-byte authentication tag
 *  - Strict authentication tag verification: any corruption or modification causes immediate failure
 *  - Zero external dependencies (uses native Node.js crypto)
 */

const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const { getKey, MAGIC_BYTES, VERSION, ALGO_ID, IV_LENGTH, TAG_LENGTH } = require('./encrypt_backup');

/**
 * Decrypts an encrypted backup file using AES-256-GCM
 * @param {string} inputPath - Path to encrypted archive (.archive.enc)
 * @param {string} outputPath - Path to write decrypted mongodump archive (.archive)
 * @param {Buffer} key - 32-byte Buffer
 * @returns {Promise<{ outputPath: string, sizeBytes: number, verified: boolean }>}
 */
async function decryptFile(inputPath, outputPath, key) {
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  const encryptedData = fs.readFileSync(inputPath);

  // Minimum header size: 4 (Magic) + 1 (Ver) + 1 (Algo) + 2 (IV Len) + 12 (IV) + 2 (Tag Len) + 16 (Tag) = 38 bytes
  const minHeaderLen = 4 + 1 + 1 + 2 + IV_LENGTH + 2 + TAG_LENGTH;
  if (encryptedData.length < minHeaderLen) {
    throw new Error(`Corrupted file: file size (${encryptedData.length} bytes) is smaller than envelope header.`);
  }

  let offset = 0;

  // 1. Verify Magic
  const magic = encryptedData.subarray(offset, offset + 4);
  offset += 4;
  if (!magic.equals(MAGIC_BYTES)) {
    throw new Error(`Invalid file format: magic bytes do not match "TMCB". Found "${magic.toString('utf8')}".`);
  }

  // 2. Verify Version
  const version = encryptedData.readUInt8(offset);
  offset += 1;
  if (version !== VERSION) {
    throw new Error(`Unsupported backup format version: ${version} (expected ${VERSION}).`);
  }

  // 3. Verify Algorithm ID
  const algoId = encryptedData.readUInt8(offset);
  offset += 1;
  if (algoId !== ALGO_ID) {
    throw new Error(`Unsupported encryption algorithm ID: ${algoId} (expected ${ALGO_ID} for AES-256-GCM).`);
  }

  // 4. Extract IV
  const ivLen = encryptedData.readUInt16BE(offset);
  offset += 2;
  if (ivLen !== IV_LENGTH) {
    throw new Error(`Invalid IV length: ${ivLen} (expected ${IV_LENGTH}).`);
  }
  const iv = encryptedData.subarray(offset, offset + IV_LENGTH);
  offset += IV_LENGTH;

  // 5. Extract Auth Tag
  const tagLen = encryptedData.readUInt16BE(offset);
  offset += 2;
  if (tagLen !== TAG_LENGTH) {
    throw new Error(`Invalid tag length: ${tagLen} (expected ${TAG_LENGTH}).`);
  }
  const authTag = encryptedData.subarray(offset, offset + TAG_LENGTH);
  offset += TAG_LENGTH;

  // 6. Ciphertext
  const ciphertext = encryptedData.subarray(offset);

  // 7. Perform Authenticated Decryption
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);

  let decrypted;
  try {
    const chunk1 = decipher.update(ciphertext);
    const chunk2 = decipher.final(); // THIS VERIFIES THE AUTH TAG
    decrypted = Buffer.concat([chunk1, chunk2]);
  } catch (err) {
    throw new Error(
      `AUTHENTICATION FAILED: Backup archive is corrupted, tampered with, or the decryption key is incorrect. (crypto error: ${err.message})`
    );
  }

  // Ensure output directory exists
  fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
  fs.writeFileSync(outputPath, decrypted);

  return {
    outputPath,
    sizeBytes: decrypted.length,
    verified: true,
  };
}

// CLI Execution Support
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('Usage: node decrypt_backup.js <encrypted_file> <decrypted_output_file>');
    process.exit(1);
  }

  const [inputPath, outputPath] = args;
  try {
    const key = getKey(process.env.BACKUP_ENCRYPTION_KEY);
    decryptFile(inputPath, outputPath, key)
      .then((res) => {
        console.log('✅ Decryption & authentication successful:');
        console.log(`  Output: ${res.outputPath}`);
        console.log(`  Size: ${res.sizeBytes} bytes`);
        console.log(`  Authenticated: ${res.verified}`);
      })
      .catch((err) => {
        console.error('❌ Decryption failed:', err.message);
        process.exit(1);
      });
  } catch (err) {
    console.error('❌ Key error:', err.message);
    process.exit(1);
  }
}

module.exports = {
  decryptFile,
};
