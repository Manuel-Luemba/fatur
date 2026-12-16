const crypto = require('crypto');
const fs = require('fs');

console.log('Gerando par de chaves RSA (2048-bit)...');

const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem'
  },
  privateKeyEncoding: {
    type: 'pkcs8',
    format: 'pem'
  }
});

const envPath = '.env';
let envContent = '';

if (fs.existsSync(envPath)) {
  envContent = fs.readFileSync(envPath, 'utf8');
}

// Formatar chaves para uma única linha para o .env ou manter como block mas o .env as vezes prefere single line com \n
// A melhor forma para o Nuxt .env é manter o formato PEM mas escapado ou usar strings se o loader suportar
const privateKeyB64 = Buffer.from(privateKey).toString('base64');
const publicKeyB64 = Buffer.from(publicKey).toString('base64');

const rsaLines = `
# RSA Keys for AGT Digital Signature
RSA_PRIVATE_KEY="${privateKey.replace(/\n/g, '\\n')}"
RSA_PUBLIC_KEY="${publicKey.replace(/\n/g, '\\n')}"
`;

if (!envContent.includes('RSA_PRIVATE_KEY')) {
  fs.appendFileSync(envPath, rsaLines);
  console.log('Chaves geradas e adicionadas ao .env com sucesso!');
} else {
  console.log('As chaves RSA já existem no .env. Nenhuma alteração feita.');
}

console.log('\n--- CHAVE PÚBLICA (Para registo na AGT) ---');
console.log(publicKey);
