<template>
  <div class="min-h-screen bg-[var(--bg-surface)] p-20 space-y-10 animate-slide-up">
    <!-- Header -->
    <header class="max-w-2xl mx-auto space-y-4">
      <div class="flex items-center gap-3">
        <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-indigo-500 flex items-center justify-center p-0.5">
          <div class="w-full h-full bg-[var(--bg-deep)] rounded-[14px] flex items-center justify-center text-emerald-400">
             <LucideDatabase :size="24" />
          </div>
        </div>
        <div>
          <h1 class="text-3xl font-black text-[var(--text-main)] italic tracking-tight uppercase">Conectividade <span class="text-emerald-400">Supabase</span></h1>
          <p class="text-slate-500 font-medium text-sm">Validando a ligação real à sua base de dados `xeiraiupxk...`</p>
        </div>
      </div>
    </header>

    <!-- Content: Todo List based on Snippet -->
    <main class="max-w-2xl mx-auto">
      <div v-if="loading" class="flex flex-col items-center justify-center py-20 space-y-4 opacity-50">
        <LucideLoader2 :size="32" class="animate-spin text-emerald-400" />
        <span class="text-[10px] font-black uppercase tracking-widest text-slate-500">A processar dados...</span>
      </div>

      <div v-else class="card p-0 bg-[var(--bg-deep)]/60 backdrop-blur-xl border-white/5 overflow-hidden">
        <div class="p-6 border-b border-white/5 bg-[var(--bg-surface)]/20 flex items-center justify-between">
           <h3 class="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
             <LucideListChecks :size="14" />
             Tabela: TODOS
           </h3>
           <span class="chip chip-success !rounded-md px-3 font-mono text-[9px]">{{ todos.length }} itens</span>
        </div>

        <ul class="divide-y divide-white/5">
          <li v-for="todo in todos" :key="todo.id" class="p-6 flex items-center gap-4 group hover:bg-emerald-500/5 transition-colors">
            <div class="w-6 h-6 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
               <LucideCheck :size="12" />
            </div>
            <div class="flex-1">
              <span class="text-sm font-bold text-[var(--text-main)] group-hover:text-emerald-400 transition-colors">{{ todo.name }}</span>
            </div>
          </li>
          <li v-if="todos.length === 0" class="p-20 text-center text-slate-600 italic text-sm">
            Nenhum registo encontrado na tabela `todos`.
          </li>
        </ul>
      </div>
    </main>

    <!-- Footer Action -->
    <div class="max-w-2xl mx-auto text-center mt-10">
      <NuxtLink to="/" class="btn btn-secondary h-9 border-white/5 text-[10px] uppercase font-black tracking-widest">
        Voltar para o Dashboard
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { createClient } from '@supabase/supabase-js'
import { LucideDatabase, LucideLoader2, LucideListChecks, LucideCheck } from 'lucide-vue-next'

definePageMeta({
  layout: false // Sem layout para focar unicamente no teste
})

const config = useRuntimeConfig()
const loading = ref(true)
const todos = ref<any[]>([])

// Nota: Aqui usamos o createClient conforme o seu snippet para teste direto,
// mas em produção no Fatur usaremos o módulo @nuxtjs/supabase.
const supabase = createClient(config.public.supabaseUrl, config.public.supabaseKey)

async function getTodos() {
  loading.value = true
  try {
    const { data, error } = await supabase.from('todos').select()
    if (error) throw error
    todos.value = data || []
  } catch (err) {
    console.error('Erro Supabase Test:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  getTodos()
})
</script>
