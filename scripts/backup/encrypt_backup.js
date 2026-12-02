/**
 * THE MORAS CAFE — Production Database Backup Encryption Utility
 *
 * Algorithm: AES-256-GCM (Authenticated Encryption with Associated Data)
 * Standards:
 *  - 256-bit encryption key from environment variable BACKUP_ENCRYPTION_KEY
 *  - Cryptographically secure 96-bit (12-byte) initialization vector (IV) per backup
 *  - 128-bit (16-byte) authentication tag to guarantee ciphertext integrity and authenticity
 *  - Self-describing envelope header (Magic "TMCB", Version 0x01)
 *  - Zero external dependencies (uses native Node.js crypto and fs streams)
 */

const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const MAGIC_BYTES = Buffer.from('TMCB', 'utf8'); // The Moras Cafe Backup
const VERSION = 0x01;
const ALGO_ID = 0x01; // 0x01 = AES-256-GCM
const IV_LENGTH = 12; // 96 bits recommended for GCM
const TAG_LENGTH = 16; // 128-bit authentication tag

/**
 * Validates and normalizes the 256-bit key from environment
 * Accepts: 64-character hex string OR 32-byte base64 string
 */
function getKey(rawKey) {
  if (!rawKey) {
    throw new Error('BACKUP_ENCRYPTION_KEY is required in environment.');
  }

  const trimmed = rawKey.trim();
  let keyBuffer;

  if (trimmed.length === 64 && /^[0-9a-fA-F]+$/.test(trimmed)) {
    keyBuffer = Buffer.from(trimmed, 'hex');
  } else {
    // Try base64
    keyBuffer = Buffer.from(trimmed, 'base64');
  }

  if (keyBuffer.length !== 32) {
    throw new Error(
      `Invalid key length: expected 32 bytes (256 bits), got ${keyBuffer.length} bytes. Provide a 64-character hex string or 44-character base64 string.`
    );
  }

  return keyBuffer;
}

/**
 * Encrypts a file using AES-256-GCM
 * @param {string} inputPath - Path to unencrypted mongodump archive (.archive or .gz)
 * @param {string} outputPath - Path to write encrypted file (.archive.enc)
 * @param {Buffer} key - 32-byte Buffer
 * @returns {Promise<{ outputPath: string, sha256: string, sizeBytes: number }>}
 */
async function encryptFile(inputPath, outputPath, key) {
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

  // Read entire input or stream. For mongodump archives under 100MB, streaming with chunked buffers
  // is memory-efficient and lets us retrieve cipher.getAuthTag() upon completion.
  const inputStream = fs.createReadStream(inputPath);
  const chunks = [];

  for await (const chunk of inputStream) {
    chunks.push(cipher.update(chunk));
  }
  chunks.push(cipher.final());
  const ciphertext = Buffer.concat(chunks);
  const authTag = cipher.getAuthTag();

  if (authTag.length !== TAG_LENGTH) {
    throw new Error(`Unexpected auth tag length: ${authTag.length}`);
  }

  // Build binary envelope:
  // [4B Magic][1B Version][1B Algo][2B IV Len][12B IV][2B Tag Len][16B Tag][Ciphertext...]
  const header = Buffer.alloc(4 + 1 + 1 + 2 + IV_LENGTH + 2 + TAG_LENGTH);
  let offset = 0;

  MAGIC_BYTES.copy(header, offset);
  offset += 4;

  header.writeUInt8(VERSION, offset);
  offset += 1;

  header.writeUInt8(ALGO_ID, offset);
  offset += 1;

  header.writeUInt16BE(IV_LENGTH, offset);
  offset += 2;

  iv.copy(header, offset);
  offset += IV_LENGTH;

  header.writeUInt16BE(TAG_LENGTH, offset);
  offset += 2;

  authTag.copy(header, offset);
  offset += TAG_LENGTH;

  const finalEncryptedPackage = Buffer.concat([header, ciphertext]);

  // Ensure output directory exists
  fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
  fs.writeFileSync(outputPath, finalEncryptedPackage);

  // Calculate SHA-256 checksum of the entire encrypted file
  const sha256 = crypto.createHash('sha256').update(finalEncryptedPackage).digest('hex');
  const sha256Path = `${outputPath}.sha256`;
  fs.writeFileSync(sha256Path, `${sha256}  ${path.basename(outputPath)}\n`, 'utf8');

  return {
    outputPath,
    sha256Path,
    sha256,
    sizeBytes: finalEncryptedPackage.length,
    ivHex: iv.toString('hex'),
  };
}

// CLI Execution Support
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('Usage: node encrypt_backup.js <input_file> <output_file>');
    process.exit(1);
  }

  const [inputPath, outputPath] = args;
  try {
    const key = getKey(process.env.BACKUP_ENCRYPTION_KEY);
    encryptFile(inputPath, outputPath, key)
      .then((res) => {
        console.log('✅ Encryption successful:');
        console.log(`  Output: ${res.outputPath}`);
        console.log(`  Size: ${res.sizeBytes} bytes`);
        console.log(`  SHA-256: ${res.sha256}`);
      })
      .catch((err) => {
        console.error('❌ Encryption failed:', err.message);
        process.exit(1);
      });
  } catch (err) {
    console.error('❌ Key error:', err.message);
    process.exit(1);
  }
}

module.exports = {
  encryptFile,
  getKey,
  MAGIC_BYTES,
  VERSION,
  ALGO_ID,
  IV_LENGTH,
  TAG_LENGTH,
};
