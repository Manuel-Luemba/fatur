<script setup lang="ts">
import { LucideZap, LucideMail, LucideLock, LucideLoader2, LucideArrowLeft, LucideEye, LucideEyeOff } from 'lucide-vue-next'

definePageMeta({
  layout: false
})

const client = useSupabaseClient()
const router = useRouter()
const route = useRoute()

const mode = ref<'login' | 'signup'>(route.query.mode === 'signup' ? 'signup' : 'login')
const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMsg = ref('')
const showPassword = ref(false)

const handleAuth = async () => {
  errorMsg.value = ''
  
  // Custom Validation for better UX
  if (!email.value.includes('@') || !email.value.includes('.')) {
    errorMsg.value = 'Por favor, insira um e-mail válido (ex: nome@empresa.com).'
    return
  }
  
  if (password.value.length < 6) {
    errorMsg.value = 'A palavra-passe deve ter pelo menos 6 caracteres.'
    return
  }

  loading.value = true
  
  try {
    if (mode.value === 'login') {
      const { error } = await client.auth.signInWithPassword({
        email: email.value,
        password: password.value,
      })
      if (error) throw error
    } else {
      const { error } = await client.auth.signUp({
        email: email.value,
        password: password.value,
      })
      if (error) throw error
      alert('Registo efetuado! Verifique o seu email se necessário.')
    }
    
    // Redirect to dashboard (onboarding middleware will catch from here)
    router.push('/dashboard')
  } catch (e: any) {
    errorMsg.value = e.message || 'Erro ao processar autenticação.'
    console.error('Auth Error:', e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-[var(--bg-surface)] flex items-center justify-center p-6 transition-colors duration-300">
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.08),transparent)] pointer-events-none"></div>
    
    <div class="max-w-md w-full space-y-10 animate-slide-up relative">
      <NuxtLink to="/" class="absolute -top-12 left-0 md:-left-12 flex items-center gap-2 text-slate-500 hover:text-indigo-400 transition-colors text-[10px] font-black uppercase tracking-widest group">
        <LucideArrowLeft :size="14" class="group-hover:-translate-x-1 transition-transform" />
        Voltar
      </NuxtLink>

      <!-- Logo & Welcome -->
      <div class="text-center space-y-4">
        <NuxtLink to="/" class="inline-block hover:scale-105 transition-transform">
          <div class="mx-auto w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-indigo-500/30">
            <LucideZap :size="32" />
          </div>
        </NuxtLink>
        <div class="space-y-1">
          <h1 class="text-3xl font-black text-[var(--text-main)] italic tracking-tight uppercase">
            Sistema <span class="text-indigo-400">Fatur</span>
          </h1>
          <p class="text-slate-500 font-medium text-sm">Gestão de faturação em conformidade com a AGT.</p>
        </div>
      </div>

      <!-- Auth Card -->
      <main class="card p-8 bg-[var(--bg-deep)]/60 backdrop-blur-xl border-white/5 shadow-2xl">
        <!-- Tabs -->
        <div class="flex bg-[var(--bg-surface)] p-1 rounded-xl border border-white/5 mb-8">
          <button 
            @click="mode = 'login'" 
            :class="['flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all', mode === 'login' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300']"
          >
            Entrar
          </button>
          <button 
            @click="mode = 'signup'" 
            :class="['flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all', mode === 'signup' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300']"
          >
            Registar
          </button>
        </div>

        <form @submit.prevent="handleAuth" class="space-y-6">
          <div class="space-y-2">
            <label class="label-field text-slate-400">Endereço de Email</label>
            <div class="relative group">
              <LucideMail class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" :size="16" />
              <input 
                v-model="email" 
                type="email" 
                required 
                class="input-field h-12 !pl-12 bg-[var(--bg-deep)]" 
                placeholder="exemplo@fatur.ao"
              >
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="label-field text-slate-400">Palavra-passe</label>
              <span v-if="mode === 'signup'" class="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Mín. 6 Caracteres</span>
            </div>
            <div class="relative group">
              <LucideLock class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" :size="16" />
              <input 
                v-model="password" 
                :type="showPassword ? 'text' : 'password'" 
                required 
                class="input-field h-12 !pl-12 !pr-12 bg-[var(--bg-deep)]" 
                placeholder="••••••••"
              >
              <button 
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-400 transition-colors focus:outline-none"
                tabindex="-1"
              >
                <LucideEyeOff v-if="showPassword" :size="18" />
                <LucideEye v-else :size="18" />
              </button>
            </div>
          </div>

          <transition name="slide-up">
            <div v-if="errorMsg" class="flex items-start gap-3 bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-red-400 text-xs">
              <div class="mt-0.5">
                <LucideZap :size="16" />
              </div>
              <p class="font-medium leading-relaxed">{{ errorMsg }}</p>
            </div>
          </transition>

          <button 
            type="submit" 
            :disabled="loading" 
            class="btn btn-primary w-full h-12 mt-4 shadow-xl shadow-indigo-500/20"
          >
            <LucideLoader2 v-if="loading" :size="18" class="animate-spin" />
            <span v-else class="text-xs font-black uppercase tracking-widest">{{ mode === 'login' ? 'Aceder Agora' : 'Criar Conta Grátis' }}</span>
          </button>
        </form>
      </main>

      <footer class="text-center pt-10">
        <p class="text-[10px] text-slate-600 font-medium uppercase tracking-[0.3em] leading-relaxed">
          Protegido por Encriptação AES-256<br>
          v1.1 Compliance Engine
        </p>
      </footer>
    </div>

    <!-- Fix Chrome Autofill White Background -->
    <component :is="'style'">
      input:-webkit-autofill,
      input:-webkit-autofill:hover,
      input:-webkit-autofill:focus,
      input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 30px #0f172a inset !important;
          -webkit-text-fill-color: white !important;
          transition: background-color 5000s ease-in-out 0s;
      }
    </component>
  </div>
</template>
