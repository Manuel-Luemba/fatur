<template>
  <div class="px-8 py-10 space-y-10 animate-slide-up">
    <UIHeader 
      title="Importar Dados" 
      accent="Configurações"
      subtitle="Migração de Catálogo & Clientes"
      :icon="LucideDatabase"
    />

    <div class="grid grid-cols-1 lg:grid-cols-4 gap-10">
      <!-- Sidebar Tabs -->
      <aside class="space-y-4">
        <button 
          v-for="type in types" :key="type.id"
          @click="activeType = type.id"
          :class="[
            'w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left group',
            activeType === type.id 
              ? 'bg-indigo-500 border-indigo-400 text-white shadow-glow' 
              : 'bg-white/[0.02] border-white/5 text-slate-500 hover:bg-white/5 hover:text-slate-300'
          ]"
        >
          <component :is="type.icon" :size="20" />
          <div class="flex-1">
            <p class="text-xs font-black uppercase tracking-widest">{{ type.label }}</p>
            <p class="text-[10px] opacity-60 font-medium">{{ type.desc }}</p>
          </div>
        </button>
      </aside>

      <!-- Import Area -->
      <section class="lg:col-span-3 space-y-8">
        <UICard padding="xl" class="bg-[var(--bg-deep)]/40 border-white/5">
          <DataImporter :type="activeType" />
        </UICard>

        <!-- Instructions -->
        <div class="p-8 rounded-3xl bg-indigo-500/[0.02] border border-indigo-500/10 space-y-4">
          <h4 class="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
            <LucideInfo :size="14" />
            Guia de Importação
          </h4>
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <li v-for="(step, idx) in steps" :key="idx" class="flex gap-4">
              <span class="text-xs font-black text-slate-800">{{ idx + 1 }}.</span>
              <p class="text-[11px] text-slate-500 leading-relaxed">{{ step }}</p>
            </li>
          </ul>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LucideDatabase, LucidePackage, LucideUsers, LucideInfo } from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import DataImporter from '~/components/ui/DataImporter.vue'

const activeType = ref<'products' | 'customers'>('products')

const types = [
  { id: 'products', label: 'Produtos', desc: 'Catálogo de itens e serviços', icon: LucidePackage },
  { id: 'customers', label: 'Clientes', desc: 'Base de dados CRM', icon: LucideUsers }
]

const steps = [
  'Prepare o seu ficheiro CSV (separado por vírgulas).',
  'Certifique-se de que a primeira linha contém os nomes das colunas.',
  'Mapeie as colunas do ficheiro para os campos do sistema.',
  'Inicie a importação e aguarde a confirmação.'
]

definePageMeta({
  middleware: 'onboarding'
})
</script>
