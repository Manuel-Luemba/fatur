<script setup lang="ts">
import { 
  LucideZap, 
  LucideShieldCheck, 
  LucideBarChart4, 
  LucideFileJson,
  LucideCheckCircle2,
  LucideArrowRight
} from 'lucide-vue-next'

definePageMeta({
  layout: false // Remove a barra lateral do dashboard
})
</script>

<template>
  <div class="min-h-screen bg-[#06080d] text-slate-300 font-sans selection:bg-indigo-500/30 overflow-x-hidden relative">
    <!-- Ambient Glow -->
    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-500/20 blur-[120px] rounded-full pointer-events-none"></div>

    <!-- NAVBAR -->
    <header class="relative z-50 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto border-b border-white/5">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <LucideZap :size="20" />
        </div>
        <span class="text-xl font-black text-white italic tracking-tight uppercase">Fatur</span>
      </div>
      <nav class="hidden md:flex items-center gap-8 text-[11px] font-black uppercase tracking-widest text-slate-400">
        <a href="#features" class="hover:text-white transition-colors">Funcionalidades</a>
        <a href="#pricing" class="hover:text-white transition-colors">Preços</a>
      </nav>
      <div class="flex items-center gap-4">
        <NuxtLink to="/login" class="text-xs font-black uppercase tracking-widest text-slate-300 hover:text-white transition-colors">
          Entrar
        </NuxtLink>
        <NuxtLink to="/login?mode=signup" class="btn btn-primary h-10 px-6 shadow-glow">
          <span class="text-[10px] font-black uppercase tracking-widest">Começar Grátis</span>
        </NuxtLink>
      </div>
    </header>

    <main class="relative z-10">
      <!-- HERO SECTION -->
      <section class="max-w-7xl mx-auto px-8 py-24 text-center space-y-8 animate-slide-up">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-4">
          <LucideShieldCheck :size="12" /> Software Certificado AGT
        </div>
        <h1 class="text-5xl md:text-7xl font-black text-white tracking-tighter leading-tight">
          A Gestão de Faturação<br>
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Elevada ao Próximo Nível</span>
        </h1>
        <p class="text-lg text-slate-400 max-w-2xl mx-auto font-medium">
          Emita faturas, controle tesouraria e exporte ficheiros SAF-T numa plataforma incrivelmente rápida. Tudo isto a partir da nuvem.
        </p>
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
          <NuxtLink to="/login?mode=signup" class="btn btn-primary h-14 px-8 w-full sm:w-auto shadow-2xl shadow-indigo-500/30 group">
            <span class="text-xs font-black uppercase tracking-widest">Criar Conta Grátis</span>
            <LucideArrowRight :size="16" class="ml-2 group-hover:translate-x-1 transition-transform" />
          </NuxtLink>
          <a href="#pricing" class="btn bg-white/5 border border-white/10 hover:bg-white/10 text-white h-14 px-8 w-full sm:w-auto">
            <span class="text-xs font-black uppercase tracking-widest">Ver Preçário</span>
          </a>
        </div>
      </section>

      <!-- FEATURES SECTION -->
      <section id="features" class="max-w-7xl mx-auto px-8 py-24 border-t border-white/5">
        <div class="text-center mb-16 space-y-4">
          <h2 class="text-3xl font-black text-white uppercase tracking-tighter">Muito Mais Que Faturas</h2>
          <p class="text-sm text-slate-500">Ferramentas de nível empresarial para Pequenas e Médias Empresas.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="card p-8 bg-[var(--bg-deep)]/40 border-white/5 hover:border-indigo-500/30 transition-colors">
            <div class="p-4 bg-indigo-500/10 text-indigo-400 rounded-2xl w-fit mb-6">
              <LucideFileJson :size="24" />
            </div>
            <h3 class="text-sm font-black text-white uppercase tracking-widest mb-3">Conformidade SAF-T</h3>
            <p class="text-xs text-slate-400 leading-relaxed">
              Exportação mensal do ficheiro SAF-T (AO) com um único clique. Assinatura RSA automática em todos os documentos fiscais emitidos.
            </p>
          </div>
          <div class="card p-8 bg-[var(--bg-deep)]/40 border-white/5 hover:border-cyan-500/30 transition-colors">
            <div class="p-4 bg-cyan-500/10 text-cyan-400 rounded-2xl w-fit mb-6">
              <LucideZap :size="24" />
            </div>
            <h3 class="text-sm font-black text-white uppercase tracking-widest mb-3">Ponto de Venda (POS)</h3>
            <p class="text-xs text-slate-400 leading-relaxed">
              Sistema de caixa ultrarrápido para lojas físicas. Emissão térmica instantânea e redução de fricção no atendimento ao cliente.
            </p>
          </div>
          <div class="card p-8 bg-[var(--bg-deep)]/40 border-white/5 hover:border-emerald-500/30 transition-colors">
            <div class="p-4 bg-emerald-500/10 text-emerald-400 rounded-2xl w-fit mb-6">
              <LucideBarChart4 :size="24" />
            </div>
            <h3 class="text-sm font-black text-white uppercase tracking-widest mb-3">Smart BI & Previsões</h3>
            <p class="text-xs text-slate-400 leading-relaxed">
              Motor de Business Intelligence integrado que prevê o fluxo de caixa a 30 dias e fornece insights acionáveis sobre os seus clientes.
            </p>
          </div>
        </div>
      </section>

      <!-- PRICING SECTION -->
      <section id="pricing" class="max-w-7xl mx-auto px-8 py-24 border-t border-white/5">
        <div class="text-center mb-16 space-y-4">
          <h2 class="text-3xl font-black text-white uppercase tracking-tighter">Planos e Preços</h2>
          <p class="text-sm text-slate-500">Pague apenas à medida que o seu negócio cresce.</p>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          
          <!-- STARTER -->
          <div class="card p-8 bg-[var(--bg-deep)]/40 border-white/5 space-y-8">
            <div>
              <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Starter</h3>
              <div class="flex items-baseline gap-2">
                <span class="text-4xl font-black text-white">0</span>
                <span class="text-[10px] font-black text-slate-500 uppercase">AOA / Mês</span>
              </div>
              <p class="text-[10px] text-slate-500 font-bold mt-2">Para experimentar sem compromissos.</p>
            </div>
            <NuxtLink to="/login?mode=signup" class="btn bg-white/5 text-white hover:bg-white/10 w-full h-12">
              <span class="text-xs font-black uppercase tracking-widest">Criar Conta</span>
            </NuxtLink>
            <ul class="space-y-4 text-xs font-medium text-slate-400">
              <li class="flex items-center gap-3"><LucideCheckCircle2 :size="16" class="text-emerald-500" /> Max. 10 Faturas / Mês</li>
              <li class="flex items-center gap-3"><LucideCheckCircle2 :size="16" class="text-emerald-500" /> Max. 50 Produtos</li>
              <li class="flex items-center gap-3"><LucideCheckCircle2 :size="16" class="text-emerald-500" /> Suporte Comunitário</li>
              <li class="flex items-center gap-3 opacity-30"><LucideCheckCircle2 :size="16" /> Exportação SAF-T (AO)</li>
              <li class="flex items-center gap-3 opacity-30"><LucideCheckCircle2 :size="16" /> Ponto de Venda (POS)</li>
            </ul>
          </div>

          <!-- PRO (Highlight) -->
          <div class="relative transform md:-translate-y-4">
            <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-500 text-white text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg shadow-indigo-500/30 z-10 border border-indigo-400/50">
              Mais Popular
            </div>
            <div class="card p-8 bg-gradient-to-b from-indigo-900/40 to-[var(--bg-deep)] border-indigo-500/30 space-y-8 shadow-2xl shadow-indigo-500/10 h-full">
              <div>
              <h3 class="text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">Pro</h3>
              <div class="flex items-baseline gap-2">
                <span class="text-4xl font-black text-white">15.000</span>
                <span class="text-[10px] font-black text-indigo-400/60 uppercase">AOA / Mês</span>
              </div>
              <p class="text-[10px] text-slate-400 font-bold mt-2">Ideal para lojas e PMEs dinâmicas.</p>
            </div>
            <NuxtLink to="/login?mode=signup" class="btn btn-primary w-full h-12 shadow-glow">
              <span class="text-xs font-black uppercase tracking-widest">Assinar Pro</span>
            </NuxtLink>
            <ul class="space-y-4 text-xs font-medium text-slate-300">
              <li class="flex items-center gap-3"><LucideCheckCircle2 :size="16" class="text-indigo-400" /> Faturas e Produtos Ilimitados</li>
              <li class="flex items-center gap-3"><LucideCheckCircle2 :size="16" class="text-indigo-400" /> Ponto de Venda (POS) Thermal</li>
              <li class="flex items-center gap-3"><LucideCheckCircle2 :size="16" class="text-indigo-400" /> Exportação SAF-T (AO)</li>
              <li class="flex items-center gap-3"><LucideCheckCircle2 :size="16" class="text-indigo-400" /> Gestão de Stock e Tesouraria</li>
              <li class="flex items-center gap-3 opacity-30"><LucideCheckCircle2 :size="16" /> Smart BI & Relatórios</li>
            </ul>
            </div>
          </div>

          <!-- ELITE -->
          <div class="card p-8 bg-[var(--bg-deep)]/40 border-white/5 space-y-8">
            <div>
              <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Elite</h3>
              <div class="flex items-baseline gap-2">
                <span class="text-4xl font-black text-white">35.000</span>
                <span class="text-[10px] font-black text-slate-500 uppercase">AOA / Mês</span>
              </div>
              <p class="text-[10px] text-slate-500 font-bold mt-2">O ERP Completo para Gestores.</p>
            </div>
            <NuxtLink to="/login?mode=signup" class="btn bg-white/5 text-white hover:bg-white/10 w-full h-12">
              <span class="text-xs font-black uppercase tracking-widest">Assinar Elite</span>
            </NuxtLink>
            <ul class="space-y-4 text-xs font-medium text-slate-400">
              <li class="flex items-center gap-3"><LucideCheckCircle2 :size="16" class="text-emerald-500" /> Tudo do plano Pro</li>
              <li class="flex items-center gap-3"><LucideCheckCircle2 :size="16" class="text-emerald-500" /> Smart BI & Previsões Analíticas</li>
              <li class="flex items-center gap-3"><LucideCheckCircle2 :size="16" class="text-emerald-500" /> Recursos Humanos & Salários</li>
              <li class="flex items-center gap-3"><LucideCheckCircle2 :size="16" class="text-emerald-500" /> Múltiplos Utilizadores e Permissões</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- FOOTER -->
      <footer class="border-t border-white/5 py-12 text-center text-slate-500 text-[10px] font-black uppercase tracking-widest">
        <p>Copyright © 2026 Fatur Angola. Todos os direitos reservados.</p>
        <p class="mt-2 text-indigo-400/50">Certificado Pela Administração Geral Tributária (AGT)</p>
      </footer>
    </main>
  </div>
</template>

<style scoped>
/* Dummy style block to fix Vite HMR cache when replacing old index.vue */
</style>
