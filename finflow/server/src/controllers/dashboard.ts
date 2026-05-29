import { Request, Response } from 'express'
import sql from '../db'

export const getDashboard = async (req: Request, res: Response): Promise<void> => {
  const userId = req.userId

  try {
    // total income and expenses for current month
    const monthlyStats = await sql`
      SELECT 
        type,
        SUM(amount) as total
      FROM transactions
      WHERE user_id = ${userId}
      AND DATE_TRUNC('month', date) = DATE_TRUNC('month', NOW())
      GROUP BY type
    `

    // overall balance (all time)
    const balanceQuery = await sql`
      SELECT
        SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as balance
      FROM transactions
      WHERE user_id = ${userId}
    `

    // spending by category this month for pie chart
    const categoryStats = await sql`
      SELECT 
        category,
        SUM(amount) as total
      FROM transactions
      WHERE user_id = ${userId}
      AND type = 'expense'
      AND DATE_TRUNC('month', date) = DATE_TRUNC('month', NOW())
      GROUP BY category
    `

    // month over month comparison
    const monthOverMonth = await sql`
      SELECT
        DATE_TRUNC('month', date) as month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expenses
      FROM transactions
      WHERE user_id = ${userId}
      AND date >= NOW() - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', date)
      ORDER BY month ASC
    `

    // format monthly stats into income/expense object
    const stats = { income: 0, expenses: 0 }
    monthlyStats.forEach((row: any) => {
      if (row.type === 'income') stats.income = parseFloat(row.total)
      if (row.type === 'expense') stats.expenses = parseFloat(row.total)
    })

    res.status(200).json({
      msg: "Dashboard fetched successfully",
      balance: parseFloat(balanceQuery[0]?.balance || 0),
      currentMonth: stats,
      categoryBreakdown: categoryStats,
      monthOverMonth: monthOverMonth
    })

  } catch (e: unknown) {
    const error = e as Error
    console.error("Dashboard Error:", error.message)
    res.status(500).json({ msg: "Internal server error" })
  }
}