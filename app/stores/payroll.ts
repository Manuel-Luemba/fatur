import { defineStore } from 'pinia'
import { useTenantStore } from './tenant'
import { useHRStore } from './hr'

export interface PayrollRecord {
  id?: string
  employee_id: string
  month: number
  year: number
  base_salary: number
  allowances: number
  irt_tax: number
  social_security: number
  net_salary: number
  status: 'draft' | 'paid'
}

export const usePayrollStore = defineStore('payroll', {
  state: () => ({
    records: [] as PayrollRecord[],
    loading: false,
    error: null as string | null
  }),

  actions: {
    calculateNetSalary(base: number, allowances: number = 0) {
      const ssRate = 0.03
      const ssAmount = base * ssRate
      
      const taxableAmount = (base + allowances) - ssAmount
      let irtAmount = 0
      
      if (taxableAmount > 100000) {
        irtAmount = (taxableAmount - 100000) * 0.10
      }
      
      const net = (base + allowances) - ssAmount - irtAmount
      
      return {
        ss: ssAmount,
        irt: irtAmount,
        net: net
      }
    },

    async processMonthlyPayroll(month: number, year: number) {
      const client = useSupabaseClient<any>()
      const hrStore = useHRStore()
      const tenantStore = useTenantStore()
      
      if (!tenantStore.currentTenant?.id) throw new Error('Empresa não identificada')
      
      this.loading = true
      try {
        if (hrStore.employees.length === 0) await hrStore.fetchEmployees()
        
        const payrollEntries = hrStore.employees
          .filter(e => e.status === 'active')
          .map(e => {
            const { ss, irt, net } = this.calculateNetSalary(e.base_salary)
            return {
              tenant_id: tenantStore.currentTenant!.id,
              employee_id: e.id,
              month,
              year,
              base_salary: e.base_salary,
              allowances: 0,
              irt_tax: irt,
              social_security: ss,
              net_salary: net,
              status: 'draft'
            }
          })

        const { data, error } = await client
          .from('payrolls')
          .insert(payrollEntries)
          .select()

        if (error) throw error
        this.records = data
        return data
      } catch (err: any) {
        this.error = err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async fetchPayrollHistory(month: number, year: number) {
      const client = useSupabaseClient<any>()
      this.loading = true
      try {
        const { data, error } = await client
          .from('payrolls')
          .select('*, employees(full_name, job_title)')
          .eq('month', month)
          .eq('year', year)

        if (error) throw error
        this.records = data
      } catch (err: any) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    }
  }
})
