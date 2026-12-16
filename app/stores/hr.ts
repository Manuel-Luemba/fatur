import { defineStore } from 'pinia'
import { useTenantStore } from './tenant'

export interface Employee {
  id: string
  tenant_id: string
  full_name: string
  nif: string
  job_title: string
  department: string
  base_salary: number
  status: 'active' | 'on_leave' | 'terminated'
  hired_at: string
  email?: string
  phone?: string
}

export interface Absence {
  id: string
  employee_id: string
  start_date: string
  end_date: string
  type: 'vacation' | 'sick' | 'unjustified' | 'other'
  reason?: string
  status: 'pending' | 'approved' | 'rejected'
}

export const useHRStore = defineStore('hr', {
  state: () => ({
    employees: [] as Employee[],
    absences: [] as Absence[],
    loading: false,
    error: null as string | null
  }),

  actions: {
    async fetchEmployees() {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      if (!tenantStore.currentTenant?.id) return

      this.loading = true
      try {
        const { data, error } = await client
          .from('employees')
          .select('*')
          .eq('tenant_id', tenantStore.currentTenant.id)
          .order('full_name', { ascending: true })

        if (error) throw error
        this.employees = data
      } catch (err: any) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async addEmployee(employee: Omit<Employee, 'id' | 'tenant_id'>) {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      if (!tenantStore.currentTenant?.id) throw new Error('Empresa não configurada')

      try {
        const { data, error } = await client
          .from('employees')
          .insert({ ...employee, tenant_id: tenantStore.currentTenant.id })
          .select()
          .single()

        if (error) throw error
        this.employees.unshift(data)
        return data
      } catch (err: any) {
        throw err
      }
    }
  }
})
