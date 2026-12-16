import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useInvoiceStore } from './invoices'
import { useExpenseStore } from './expenses'
import { useTreasuryStore } from './treasury'

export const useAnalyticsStore = defineStore('analytics', () => {
  const invoiceStore = useInvoiceStore()
  const expenseStore = useExpenseStore()
  const treasuryStore = useTreasuryStore()

  // 1. Time Helpers
  const now = new Date()
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)

  // 2. Revenue Metrics
  const revenueThisMonth = computed(() => {
    return invoiceStore.invoices
      .filter(i => i.type === 'FT' && new Date(i.date) >= startOfThisMonth)
      .reduce((acc, i) => acc + Number(i.total_amount), 0)
  })

  const revenueLastMonth = computed(() => {
    return invoiceStore.invoices
      .filter(i => i.type === 'FT' && new Date(i.date) >= startOfLastMonth && new Date(i.date) <= endOfLastMonth)
      .reduce((acc, i) => acc + Number(i.total_amount), 0)
  })

  const revenueGrowth = computed(() => {
    if (revenueLastMonth.value === 0) return 100
    return ((revenueThisMonth.value - revenueLastMonth.value) / revenueLastMonth.value) * 100
  })

  // 3. Debt Metrics
  const pendingDebt = computed(() => {
    return invoiceStore.invoices
      .filter(i => i.type === 'FT' && i.status === 'pending')
      .reduce((acc, i) => acc + Number(i.total_amount), 0)
  })

  const overdueDebt = computed(() => {
    return invoiceStore.invoices
      .filter(i => i.type === 'FT' && i.status === 'pending' && i.due_date && new Date(i.due_date) < now)
      .reduce((acc, i) => acc + Number(i.total_amount), 0)
  })

  // 4. Expense Metrics
  const expensesThisMonth = computed(() => {
    return expenseStore.expenses
      .filter(e => new Date(e.date) >= startOfThisMonth)
      .reduce((acc, e) => acc + Number(e.amount), 0)
  })

  // 5. Predictive Cashflow (Last 15 days + Next 15 days)
  const predictiveCashflow = computed(() => {
    const data = []
    let currentBalance = treasuryStore.netBalance || 0
    const dailyAvgRev = revenueThisMonth.value / (now.getDate() || 1)
    const dailyAvgExp = expensesThisMonth.value / (now.getDate() || 1)
    
    // Past 15 days (Simulated for chart smoothness)
    for(let i = 15; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      data.push({
        x: d.toISOString().split('T')[0],
        y: currentBalance - (dailyAvgRev * i) + (dailyAvgExp * i),
        isPrediction: false
      })
    }

    // Next 15 days (Predicted)
    let projectedBalance = currentBalance
    for(let i = 1; i <= 15; i++) {
      const d = new Date()
      d.setDate(d.getDate() + i)
      projectedBalance = projectedBalance + dailyAvgRev - dailyAvgExp
      data.push({
        x: d.toISOString().split('T')[0],
        y: projectedBalance,
        isPrediction: true
      })
    }
    return data
  })

  // 6. Top Performers
  const topCustomers = computed(() => {
    const customers: Record<string, number> = {}
    invoiceStore.invoices.forEach(i => {
      if (i.type === 'FT') {
        customers[i.customer_name] = (customers[i.customer_name] || 0) + Number(i.total_amount)
      }
    })
    return Object.entries(customers)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)
  })

  const topProducts = computed(() => {
    const products: Record<string, number> = {}
    invoiceStore.invoices.forEach(inv => {
      if (inv.type === 'FT') {
        inv.items.forEach(item => {
          products[item.description] = (products[item.description] || 0) + (item.quantity * item.unitPrice)
        })
      }
    })
    return Object.entries(products)
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
  })

  // 7. AI Smart Insights Engine
  const smartInsights = computed(() => {
    const insights = []
    
    // Revenue Insight
    if (revenueGrowth.value > 10) {
      insights.push({ type: 'positive', text: `Crescimento fantástico de ${revenueGrowth.value.toFixed(1)}% nas receitas face ao mês anterior. Mantenha o ritmo!` })
    } else if (revenueGrowth.value < -10 && revenueLastMonth.value > 0) {
      insights.push({ type: 'warning', text: `Atenção: As suas vendas caíram ${Math.abs(revenueGrowth.value).toFixed(1)}% este mês. Considere campanhas de recuperação.` })
    }

    // Debt Insight
    if (overdueDebt.value > 0) {
      insights.push({ type: 'danger', text: `Tem ${overdueDebt.value.toLocaleString()} AOA em faturas vencidas. É crucial focar na cobrança ativa para não asfixiar a tesouraria.` })
    } else if (pendingDebt.value === 0 && revenueThisMonth.value > 0) {
      insights.push({ type: 'positive', text: `Zero dívidas pendentes! Os seus recebimentos estão perfeitamente otimizados.` })
    }

    // Expense Insight
    if (expensesThisMonth.value > revenueThisMonth.value) {
      insights.push({ type: 'danger', text: `Alerta Vermelho: As suas despesas mensais estão a superar as receitas. Corte custos operacionais não essenciais.` })
    } else if (expensesThisMonth.value > 0 && (expensesThisMonth.value / revenueThisMonth.value) < 0.4) {
      insights.push({ type: 'positive', text: `A sua margem operacional bruta está saudável, com despesas representando menos de 40% das receitas.` })
    }

    if (insights.length === 0) {
      insights.push({ type: 'info', text: `A sua operação encontra-se estável. Continue a registar vendas e despesas para obter mais insights.` })
    }

    return insights
  })

  return {
    revenueThisMonth,
    revenueGrowth,
    pendingDebt,
    overdueDebt,
    expensesThisMonth,
    predictiveCashflow,
    topCustomers,
    topProducts,
    smartInsights
  }
})
