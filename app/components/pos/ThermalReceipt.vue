<template>
  <div class="thermal-receipt bg-white text-black p-4 font-mono text-[10px] w-[80mm] mx-auto leading-tight shadow-lg border border-slate-100">
    <!-- Header -->
    <div class="text-center space-y-1 mb-4 border-b border-dashed border-black pb-4">
       <h2 class="text-xs font-bold uppercase">{{ tenantStore.currentTenant?.name }}</h2>
       <p>{{ tenantStore.currentTenant?.address }}</p>
       <p>NIF: {{ tenantStore.currentTenant?.nif }}</p>
       <p>TEL: {{ tenantStore.currentTenant?.phone }}</p>
    </div>

    <!-- Info -->
    <div class="space-y-1 mb-4">
       <div class="flex justify-between">
          <span>{{ docType }} {{ docNumber }}</span>
          <span>{{ date }}</span>
       </div>
       <div class="flex justify-between">
          <span>OPERADOR: {{ operator }}</span>
          <span>HORA: {{ time }}</span>
       </div>
       <div class="border-t border-black pt-1">
          <p>CLIENTE: {{ customerName }}</p>
          <p>NIF: {{ customerNif }}</p>
       </div>
    </div>

    <!-- Items -->
    <div class="border-t border-b border-black py-2 mb-4">
       <div class="grid grid-cols-12 font-bold mb-1">
          <span class="col-span-6">DESCRIÇÃO</span>
          <span class="col-span-2 text-right">QTD</span>
          <span class="col-span-4 text-right">VALOR</span>
       </div>
       <div v-for="(item, idx) in items" :key="idx" class="grid grid-cols-12 mb-1">
          <span class="col-span-6 uppercase">{{ item.name }}</span>
          <span class="col-span-2 text-right">{{ item.quantity }}</span>
          <span class="col-span-4 text-right">{{ (item.quantity * item.price).toLocaleString() }}</span>
       </div>
    </div>

    <!-- Totals -->
    <div class="space-y-1 mb-4">
       <div class="flex justify-between">
          <span>SUBTOTAL</span>
          <span>{{ subtotal.toLocaleString() }} AOA</span>
       </div>
       <div class="flex justify-between">
          <span>IVA (14%)</span>
          <span>{{ tax.toLocaleString() }} AOA</span>
       </div>
       <div class="flex justify-between font-bold text-xs border-t border-black pt-1">
          <span>TOTAL A PAGAR</span>
          <span>{{ total.toLocaleString() }} AOA</span>
       </div>
    </div>

    <!-- Payment -->
    <div class="mb-4">
       <p>MODO PAGAMENTO: {{ paymentMethod }}</p>
    </div>

    <!-- Footer AGT -->
    <div class="text-center space-y-1 border-t border-dashed border-black pt-4">
       <p class="font-bold">OBRIGADO PELA PREFERÊNCIA</p>
       <p class="text-[8px] italic">{{ agtHash }}</p>
       <p class="text-[8px]">Software Certificado nº 000/AGT/2026</p>
       <p class="text-[8px]">Processado por Computador</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useTenantStore } from '~/stores/tenant'

const tenantStore = useTenantStore()

defineProps<{
  docType: string
  docNumber: string
  date: string
  time: string
  operator: string
  customerName: string
  customerNif: string
  items: any[]
  subtotal: number
  tax: number
  total: number
  paymentMethod: string
  agtHash: string
}>()
</script>

<style scoped>
@media print {
  body * { visibility: hidden; }
  .thermal-receipt, .thermal-receipt * { visibility: visible; }
  .thermal-receipt {
    position: absolute;
    left: 0;
    top: 0;
    width: 80mm;
    margin: 0;
    box-shadow: none;
    border: none;
  }
}
</style>
