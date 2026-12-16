export interface Tenant {
  id: string
  name: string
  nif: string
  address?: string
  city?: string
  logo_url?: string
  phone?: string
  email?: string
  last_hash?: string
  created_at: string
}

export interface Customer {
  id: string
  tenant_id: string
  name: string
  nif: string
  address?: string
  email?: string
  phone?: string
  created_at: string
}

export interface Product {
  id: string
  tenant_id: string
  name: string
  sku?: string
  price: number
  unit: string
  vat_rate: number
  vat_code: string
  created_at: string
}

export interface InvoiceItem {
  id: string
  productId: string
  description: string
  type?: 'P' | 'S'
  quantity: number
  unitPrice: number
  costPrice: number
  taxRate: number
  taxAmount: number
  total: number
}

export type InvoiceStatus = 'paid' | 'pending' | 'canceled'
export type DocumentType = 'FT' | 'FR' | 'OR' | 'NP' | 'RE' | 'NC'

export interface Invoice {
  id: string
  tenant_id: string
  type: DocumentType
  number: string
  customer_id: string
  customer_name: string
  customer_phone?: string
  date: string
  due_date: string
  items: InvoiceItem[]
  subtotal: number
  tax_total: number
  total_amount: number
  status: InvoiceStatus
  hash: string
  signature?: string
  previous_hash?: string
  hash_control?: string
  referenced_number?: string
  void_reason?: string
  notes?: string
  created_at: string
}
