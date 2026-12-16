import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface BankAccount {
  id?: string
  tenant_id?: string
  bank_name: string
  account_number: string
  iban: string
  is_default: boolean
}

export interface Tenant {
  id: string
  name: string
  nif: string
  address?: string
  email?: string
  phone?: string
  website?: string
  logo_url?: string
  agt_cert_number?: string
  is_onboarded: boolean
  modules?: Record<string, boolean>
  plan_modules?: Record<string, boolean>
}

export const useTenantStore = defineStore('tenant', () => {
  const currentTenant = ref<Tenant | null>(null)
  const bankAccounts = ref<BankAccount[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isConfigured = computed(() => !!currentTenant.value?.is_onboarded)
  const defaultBank = computed(() => bankAccounts.value.find(b => b.is_default) || bankAccounts.value[0])
  
  const hasModule = (moduleName: string) => {
    if (currentTenant.value?.plan_modules && currentTenant.value.plan_modules[moduleName] === false) {
      return false
    }
    if (!currentTenant.value?.modules) return moduleName === 'dashboard'
    return currentTenant.value.modules[moduleName] === true
  }

  async function fetchTenant() {
    const client = useSupabaseClient<any>()
    
    // Proteção para garantir que temos o utilizador antes de pedir o tenant
    const user = useSupabaseUser()
    if (!user.value?.id) return

    loading.value = true
    try {
      // O Supabase usa RLS para devolver apenas o tenant ao qual o utilizador pertence.
      const { data, error: err } = await client
        .from('tenants')
        .select('*')
        .maybeSingle()

      if (err) throw err

      if (data) {
        const t = data as any
        currentTenant.value = {
          ...t,
          is_onboarded: !!t.nif && !!t.name
        }
        await fetchBankAccounts()
      } else {
        currentTenant.value = null
      }
    } catch (err: any) {
      error.value = err.message
      console.error('Failed to fetch tenant:', err)
    } finally {
      loading.value = false
    }
  }

  async function fetchBankAccounts() {
    const client = useSupabaseClient<any>()
    if (!currentTenant.value?.id) return
    
    try {
      const { data, error: err } = await client
        .from('bank_accounts')
        .select('*')
        .eq('tenant_id', currentTenant.value.id)
        .order('is_default', { ascending: false })

      if (err) throw err
      bankAccounts.value = data || []
    } catch (err: any) {
      console.error('Failed to fetch bank accounts:', err)
    }
  }

  async function addBankAccount(account: Omit<BankAccount, 'id' | 'tenant_id'>) {
    const client = useSupabaseClient<any>()
    if (!currentTenant.value?.id) throw new Error('Empresa não identificada')

    try {
      if (account.is_default || bankAccounts.value.length === 0) {
        await client
          .from('bank_accounts')
          .update({ is_default: false })
          .eq('tenant_id', currentTenant.value.id)
        
        if (bankAccounts.value.length === 0) account.is_default = true
      }

      const { data, error: err } = await client
        .from('bank_accounts')
        .insert({ ...account, tenant_id: currentTenant.value.id })
        .select()
        .single()

      if (err) throw err
      await fetchBankAccounts()
      return data
    } catch (err: any) {
      throw err
    }
  }

  async function deleteBankAccount(id: string) {
    const client = useSupabaseClient<any>()
    try {
      const { error: err } = await client
        .from('bank_accounts')
        .delete()
        .eq('id', id)

      if (err) throw err
      await fetchBankAccounts()
    } catch (err: any) {
      throw err
    }
  }

  async function setBankAsDefault(id: string) {
    const client = useSupabaseClient<any>()
    if (!currentTenant.value?.id) return

    try {
      await client
        .from('bank_accounts')
        .update({ is_default: false })
        .eq('tenant_id', currentTenant.value.id)

      const { error: err } = await client
        .from('bank_accounts')
        .update({ is_default: true })
        .eq('id', id)

      if (err) throw err
      await fetchBankAccounts()
    } catch (err: any) {
      console.error('Failed to set default bank:', err)
      throw err
    }
  }

  async function updateTenant(tenantData: Partial<Tenant>) {
    const client = useSupabaseClient<any>()
    const user = useSupabaseUser()

    if (!user.value?.id) throw new Error('Utilizador não autenticado')

    loading.value = true
    try {
      const payload: any = {
        ...tenantData,
      }
      
      let data, err;
      
      if (currentTenant.value?.id) {
        payload.id = currentTenant.value.id
        const res = await client
          .from('tenants')
          .update(payload)
          .eq('id', currentTenant.value.id)
          .select()
          .single()
        data = res.data; err = res.error;
      } else {
        // Se não tiver tenant criado, inserimos um novo
        const res = await client
          .from('tenants')
          .insert(payload)
          .select()
          .single()
        data = res.data; err = res.error;
        
        // E associamos o utilizador logado a esse novo tenant na tabela de profiles
        if (data && !err) {
            await client
              .from('profiles')
              .update({ tenant_id: data.id })
              .eq('id', user.value.id)
        }
      }

      if (err) throw err

      const t = data as any
      currentTenant.value = {
        ...t,
        is_onboarded: !!t.nif && !!t.name
      }
      return t
    } catch (err: any) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function uploadLogo(file: File) {
    const client = useSupabaseClient<any>()
    const user = useSupabaseUser()
    if (!user.value?.id) throw new Error('Utilizador não autenticado')

    loading.value = true
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.value.id}-${Math.random()}.${fileExt}`
      const filePath = `${fileName}`

      const { error: uploadError } = await client.storage
        .from('tenants')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = client.storage
        .from('tenants')
        .getPublicUrl(filePath)

      await updateTenant({ logo_url: publicUrl })
      return publicUrl
    } catch (err: any) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    currentTenant,
    bankAccounts,
    loading,
    error,
    isConfigured,
    defaultBank,
    hasModule,
    fetchTenant,
    fetchBankAccounts,
    addBankAccount,
    deleteBankAccount,
    setBankAsDefault,
    updateTenant,
    uploadLogo
  }
})
