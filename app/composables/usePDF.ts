import { jsPDF } from 'jspdf'
import 'jspdf-autotable'
import type { Invoice } from '~/stores/invoices'
import { useTenantStore } from '~/stores/tenant'
import { useTreasuryStore } from '~/stores/treasury'

export const usePDF = () => {
  const tenantStore = useTenantStore()
  const treasuryStore = useTreasuryStore()

  const imageToBase64 = (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'Anonymous'
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        ctx?.drawImage(img, 0, 0)
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = reject
      img.src = url
    })
  }

  const generateInvoicePDF = async (invoice: Invoice) => {
    const doc = new jsPDF()
    const company = tenantStore.currentTenant
    const margin = 20
    const primaryColor = [79, 70, 229] // Indigo

    let currentY = 20

    // 2. Logótipo e Cabeçalho
    if (company?.logo_url) {
      try {
        const base64Logo = await imageToBase64(company.logo_url)
        doc.addImage(base64Logo, 'PNG', margin, 15, 25, 25)
        currentY = 45 // Descer o texto se houver logo
      } catch (e) {
        console.warn('PDF: Falha ao carregar logo', e)
        currentY = 20
      }
    }

    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(79, 70, 229)
    doc.text(company?.name || 'EMPRESA NÃO CONFIGURADA', margin, currentY)
    
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100)
    doc.text(`NIF: ${company?.nif || '---'}`, margin, currentY + 5)
    doc.text(company?.address || 'Endereço Indisponível', margin, currentY + 9)
    doc.text(company?.phone || '', margin, currentY + 13)

    // 4. Título do Documento & Detalhes
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0)
    const docTypeMap: any = { 
      'FT': 'FATURA', 
      'OR': 'ORÇAMENTO', 
      'NP': 'NOTA DE PREÇO', 
      'NC': 'NOTA DE CRÉDITO (ANULAÇÃO)' 
    }
    const docTitle = docTypeMap[invoice.type] || 'DOCUMENTO'
    doc.text(docTitle, 140, 20)
    
    doc.setFontSize(9)
    doc.text(`Número: ${invoice.number}`, 140, 27)
    doc.text(`Data: ${invoice.date}`, 140, 32)
    
    if (invoice.type === 'NC' && invoice.referenced_number) {
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(220, 38, 38) // Reddish for attention
      doc.text(`Ref. Doc: ${invoice.referenced_number}`, 140, 37)
      doc.setFontSize(7)
      doc.setFont('helvetica', 'italic')
      doc.text(`Motivo: ${invoice.void_reason || 'Retificação de valores'}`, 140, 41)
      doc.setTextColor(0)
    } else {
      doc.text(`Vencimento: ${invoice.due_date || 'Pronto Pag.'}`, 140, 37)
    }

    // 5. Dados do Cliente (Ajustado dinamicamente)
    const sectionStartY = Math.max(70, currentY + 25)
    doc.setDrawColor(230)
    doc.line(margin, sectionStartY - 10, 190, sectionStartY - 10)
    
    doc.setFontSize(8)
    doc.setFont('helvetica', 'bold')
    doc.text('EXMO(S) SENHOR(ES):', margin, sectionStartY)
    doc.setFont('helvetica', 'normal')
    doc.text(invoice.customer_name, margin, sectionStartY + 5)
    doc.text(`Referência: ${invoice.customer_id.substring(0, 8)}`, margin, sectionStartY + 9)

    // 6. Tabela de Itens
    const tableData = invoice.items.map(item => [
      item.description,
      item.quantity,
      `${item.unitPrice.toLocaleString()} AOA`,
      `${item.taxRate}%`,
      `${(item.quantity * item.unitPrice).toLocaleString()} AOA`
    ])

    ;(doc as any).autoTable({
      startY: sectionStartY + 15,
      head: [['Descrição', 'Qtd', 'P. Unitário', 'IVA', 'Subtotal']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: primaryColor, textColor: 255, fontSize: 8 },
      bodyStyles: { fontSize: 8 },
      margin: { left: margin, right: margin }
    })

    // 7. Totais & Rodapé
    const lastY = (doc as any).lastAutoTable.finalY + 15
    
    // Quadro de Impostos (Obrigatório AGT)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'bold')
    doc.text('RESUMO DE IMPOSTOS', margin, lastY)
    
    const taxSummary = [
      ['IVA (14%)', `${Number(invoice.subtotal).toLocaleString()} AOA`, `${Number(invoice.tax_total).toLocaleString()} AOA`],
      ['Total', `${Number(invoice.subtotal).toLocaleString()} AOA`, `${Number(invoice.tax_total).toLocaleString()} AOA`]
    ]
    
    ;(doc as any).autoTable({
      startY: lastY + 2,
      head: [['Taxa', 'Base de Incidência', 'Valor do Imposto']],
      body: taxSummary,
      theme: 'plain',
      styles: { fontSize: 7 },
      headStyles: { fillColor: [245, 245, 245], textColor: 0, fontStyle: 'bold' },
      margin: { left: margin, right: 100 }
    })

    // Totais no lado direito
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0)
    doc.text(`Subtotal:`, 140, lastY + 10)
    doc.text(`${Number(invoice.subtotal).toLocaleString()} AOA`, 190, lastY + 10, { align: 'right' })
    
    doc.text(`IVA Total:`, 140, lastY + 16)
    doc.text(`${Number(invoice.tax_total).toLocaleString()} AOA`, 190, lastY + 16, { align: 'right' })
    
    doc.setFillColor(79, 70, 229)
    doc.rect(138, lastY + 22, 54, 10, 'F')
    doc.setTextColor(255)
    doc.text(`TOTAL FINAL:`, 140, lastY + 29)
    doc.text(`${Number(invoice.total_amount).toLocaleString()} AOA`, 190, lastY + 29, { align: 'right' })

    // 8. Contas Bancárias (Se existirem)
    if (treasuryStore.bankAccounts.length > 0) {
      const bankY = lastY + 40
      doc.setFontSize(8)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(100)
      doc.text('DADOS PARA PAGAMENTO (IBAN):', margin, bankY)
      
      treasuryStore.bankAccounts.slice(0, 3).forEach((bank, i) => {
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(7)
        doc.setTextColor(0)
        doc.text(`${bank.bank_name}: ${bank.iban}`, margin, bankY + 5 + (i * 4))
      })
    }

    // 9. Certificação & Rodapé Legal
    const footerY = 285
    doc.setFontSize(7)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(150)
    
    doc.setDrawColor(240)
    doc.line(margin, footerY - 5, 190, footerY - 5)
    
    if (invoice.hash) {
      doc.setFont('helvetica', 'bold')
      doc.text(`${invoice.hash}-`, margin, footerY)
      doc.setFont('helvetica', 'normal')
      doc.text(`Processado por programa certificado n.º 204/AGT/2026 / FATUR`, margin + 10, footerY)
    } else {
      doc.text(`Documento sem valor fiscal`, margin, footerY)
    }
    
    doc.text(`Página 1 de 1`, 190, footerY, { align: 'right' })
    
    if (invoice.type === 'NC') {
      doc.setFont('helvetica', 'bold')
      doc.text(`Este documento retificativo foi comunicado ao adquirente para efeitos do Art. 78º do CIVA.`, margin, footerY + 4)
    } else {
      doc.text(`Os bens/serviços foram colocados à disposição do adquirente na data e local do documento.`, margin, footerY + 4)
    }

    // 9. Salvar / Download
    doc.save(`${invoice.number.replace('/', '-')}.pdf`)
  }

  return {
    generateInvoicePDF
  }
}
