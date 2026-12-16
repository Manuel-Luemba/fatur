import crypto from 'crypto'

/**
 * Utilitários para Assinatura Digital RSA (AGT)
 */

export function generateKeyPair() {
  return crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: 'spki',
      format: 'pem'
    },
    privateKeyEncoding: {
      type: 'pkcs8',
      format: 'pem'
    }
  })
}

/**
 * Assina a string de dados conforme especificação da AGT.
 * Formato da string a assinar: 
 * DataFatura;DataSistema;NumDocumento;TotalBruto;HashAnterior
 */
export function signData(dataToSign: string, privateKeyPem: string): string {
  const sign = crypto.createSign('SHA1')
  sign.update(dataToSign)
  sign.end()
  const signature = sign.sign(privateKeyPem, 'base64')
  return signature
}

/**
 * Verifica a assinatura
 */
export function verifySignature(dataToVerify: string, signatureBase64: string, publicKeyPem: string): boolean {
  const verify = crypto.createVerify('SHA1')
  verify.update(dataToVerify)
  verify.end()
  return verify.verify(publicKeyPem, signatureBase64, 'base64')
}
