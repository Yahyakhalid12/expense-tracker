"use client"

import { useState } from "react"
import { Download, FileText, Calendar, TrendingUp, Users, Tag, Filter } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import { addDays } from "date-fns"

export function ReportsPage() {
  const [dateRange, setDateRange] = useState({
    from: new Date(2024, 0, 1),
    to: addDays(new Date(), 0),
  })
  const [selectedPeriod, setSelectedPeriod] = useState("all")

  // Mock report data
  const reportTypes = [
    {
      id: "user-summary",
      title: "User Summary Report",
      description: "Complete overview of all users and their activity",
      icon: Users,
      color: "bg-blue-500",
      data: {
        totalUsers: 1247,
        activeUsers: 892,
        newUsersThisMonth: 156,
        averageExpensePerUser: 2450
      }
    },
    {
      id: "expense-breakdown",
      title: "Expense Breakdown Report",
      description: "Detailed breakdown of expenses by category",
      icon: TrendingUp,
      color: "bg-green-500",
      data: {
        totalExpenses: 45678,
        topCategory: "Food & Dining",
        categoriesCount: 24,
        averageExpensePerCategory: 1903
      }
    },
    {
      id: "monthly-trends",
      title: "Monthly Trends Report",
      description: "Monthly expense trends and patterns",
      icon: Calendar,
      color: "bg-purple-500",
      data: {
        currentMonth: 45678,
        previousMonth: 39234,
        growth: "+16.4%",
        trend: "increasing"
      }
    },
    {
      id: "category-performance",
      title: "Category Performance Report",
      description: "Performance metrics for each expense category",
      icon: Tag,
      color: "bg-orange-500",
      data: {
        mostUsed: "Food & Dining",
        leastUsed: "Healthcare",
        averageUsage: 67,
        totalCategories: 24
      }
    }
  ]

  const exportReport = (reportType: string) => {
    let data: any[] = []
    let filename = ""

    switch (reportType) {
      case "user-summary":
        data = [
          { Metric: "Total Users", Value: 1247 },
          { Metric: "Active Users", Value: 892 },
          { Metric: "New Users This Month", Value: 156 },
          { Metric: "Average Expense Per User", Value: "$2,450" }
        ]
        filename = "user_summary_report"
        break
      case "expense-breakdown":
        data = [
          { Category: "Food & Dining", Expenses: 156, Percentage: "23.4%" },
          { Category: "Transportation", Expenses: 89, Percentage: "13.3%" },
          { Category: "Shopping", Expenses: 234, Percentage: "35.1%" },
          { Category: "Entertainment", Expenses: 67, Percentage: "10.0%" },
          { Category: "Healthcare", Expenses: 45, Percentage: "6.7%" },
          { Category: "Utilities", Expenses: 78, Percentage: "11.7%" }
        ]
        filename = "expense_breakdown_report"
        break
      case "monthly-trends":
        data = [
          { Month: "January 2024", Expenses: 38234, Users: 1100 },
          { Month: "February 2024", Expenses: 41567, Users: 1150 },
          { Month: "March 2024", Expenses: 39234, Users: 1200 },
          { Month: "April 2024", Expenses: 45678, Users: 1247 }
        ]
        filename = "monthly_trends_report"
        break
      case "category-performance":
        data = [
          { Category: "Food & Dining", Usage: 156, Performance: "High" },
          { Category: "Transportation", Usage: 89, Performance: "Medium" },
          { Category: "Shopping", Usage: 234, Performance: "Very High" },
          { Category: "Entertainment", Usage: 67, Performance: "Medium" },
          { Category: "Healthcare", Usage: 45, Performance: "Low" },
          { Category: "Utilities", Usage: 78, Performance: "Medium" }
        ]
        filename = "category_performance_report"
        break
    }

    exportToCSV(data, filename)
  }

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) return
    
    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = row[header]
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`
        }
        return value
      }).join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `${filename}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const exportAllReports = () => {
    reportTypes.forEach(report => {
      setTimeout(() => exportReport(report.id), 100 * reportTypes.indexOf(report))
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Reports & Analytics</h2>
          <p className="text-muted-foreground">Generate and export detailed reports</p>
        </div>
        <Button onClick={exportAllReports} className="bg-green-600 hover:bg-green-700">
          <Download className="mr-2 h-4 w-4" />
          Export All Reports
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Report Filters
          </CardTitle>
          <CardDescription>Customize your reports with date ranges and filters</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex flex-col space-y-2">
              <label className="text-sm font-medium">Time Period</label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {selectedPeriod === "custom" && (
              <div className="flex flex-col space-y-2">
                <label className="text-sm font-medium">Date Range</label>
                <DatePickerWithRange date={dateRange} setDate={setDateRange} />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Report Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {reportTypes.map((report) => {
          const IconComponent = report.icon
          return (
            <Card key={report.id} className="relative overflow-hidden">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${report.color}`}>
                      <IconComponent className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{report.title}</CardTitle>
                      <CardDescription>{report.description}</CardDescription>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportReport(report.id)}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(report.data).map(([key, value]) => (
                    <div key={key} className="space-y-1">
                      <p className="text-sm text-muted-foreground capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </p>
                      <p className="text-lg font-semibold">
                        {typeof value === 'string' && value.startsWith('+') ? (
                          <Badge variant="default" className="bg-green-100 text-green-800">
                            {value}
                          </Badge>
                        ) : (
                          value
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Export Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Export Actions</CardTitle>
          <CardDescription>Common export actions for quick access</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-5">
            <Button variant="outline" onClick={() => exportReport("user-summary")}>
              <FileText className="mr-2 h-4 w-4" />
              User Summary
            </Button>
            <Button variant="outline" onClick={() => exportReport("expense-breakdown")}>
              <TrendingUp className="mr-2 h-4 w-4" />
              Expense Breakdown
            </Button>
            <Button variant="outline" onClick={() => exportReport("monthly-trends")}>
              <Calendar className="mr-2 h-4 w-4" />
              Monthly Trends
            </Button>
            <Button variant="outline" onClick={() => exportReport("category-performance")}>
              <Tag className="mr-2 h-4 w-4" />
              Category Performance
            </Button>
            <Button variant="outline" onClick={exportAllReports}>
              <Download className="mr-2 h-4 w-4" />
              Export All
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
