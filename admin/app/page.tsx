"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Bell, Home, Users, Tag, Settings, LogOut, Plus, Search, MoreHorizontal, Edit, Trash2, Download, FileText, UsersIcon, TrendingUp, Calendar } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ReportsPage } from "@/components/reports-page"
import { UserDetailsModal } from "@/components/UserDetailsModal"
import { apiService } from "@/lib/api"

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false)
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [stats, setStats] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [pagination, setPagination] = useState<any>(null)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [isUserDetailsOpen, setIsUserDetailsOpen] = useState(false)
  const router = useRouter()

  // Load data on component mount
  useEffect(() => {
    loadData()
  }, [currentPage, searchTerm])

  const loadData = async () => {
    try {
      setLoading(true)
      setError("")

      if (activeTab === "dashboard") {
        const statsResponse = await apiService.getAdminStats()
        setStats(statsResponse.stats)
      } else if (activeTab === "users") {
        const usersResponse = await apiService.getAllUsers({
          page: currentPage,
          limit: 10,
          search: searchTerm
        })
        setUsers(usersResponse.users)
        setPagination(usersResponse.pagination)
      } else if (activeTab === "categories") {
        const categoriesResponse = await apiService.getAllCategories()
        setCategories(categoriesResponse.categories)
      }
    } catch (err: any) {
      setError(err.message || "Failed to load data")
      if (err.message?.includes("403")) {
        router.push("/login")
      }
    } finally {
      setLoading(false)
    }
  }

  // Export functions
  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = row[header];
        // Escape commas and quotes in CSV
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportUsersData = () => {
    const userData = users.map(user => ({
      Name: user.name,
      Email: user.email,
      Status: user.status,
      'Join Date': new Date(user.joinDate).toLocaleDateString(),
      'Total Expenses': user.totalExpenses
    }));
    exportToCSV(userData, 'users_data');
  };

  const exportCategoriesData = () => {
    const categoryData = categories.map(category => ({
      Name: category.name,
      Description: category.description,
      Color: category.color,
      'Total Expenses': category.expenses
    }));
    exportToCSV(categoryData, 'categories_data');
  };

  const exportExpenseReport = () => {
    const reportData = categories.map(category => ({
      Category: category.name,
      'Total Expenses': category.expenses,
      'Percentage': ((category.expenses / categories.reduce((sum, cat) => sum + cat.expenses, 0)) * 100).toFixed(2) + '%'
    }));
    exportToCSV(reportData, 'expense_report');
  };

  const exportUserActivityReport = () => {
    const activityData = users.map(user => ({
      Name: user.name,
      Email: user.email,
      Status: user.isActive ? "Active" : "Inactive",
      'Days Since Join': Math.floor((new Date().getTime() - new Date(user.createdAt).getTime()) / (1000 * 3600 * 24)),
      'Total Expenses': user.expenseCount,
      'Total Amount': user.totalAmount
    }));
    exportToCSV(activityData, 'user_activity_report');
  };

  // Form handling functions
  const [newCategory, setNewCategory] = useState({ name: "", color: "#3b82f6", icon: "💰" })
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "user" })

  const handleAddCategory = async () => {
    try {
      await apiService.createGlobalCategory(newCategory)
      setIsAddCategoryOpen(false)
      setNewCategory({ name: "", color: "#3b82f6", icon: "💰" })
      loadData()
    } catch (err: any) {
      setError(err.message || "Failed to create category")
    }
  }

  const handleAddUser = async () => {
    try {
      await apiService.createUser(newUser)
      setIsAddUserOpen(false)
      setNewUser({ name: "", email: "", password: "", role: "user" })
      loadData()
    } catch (err: any) {
      setError(err.message || "Failed to create user")
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
      try {
        await apiService.deleteUser(userId)
        loadData()
      } catch (err: any) {
        setError(err.message || "Failed to delete user")
      }
    }
  }

  const handleViewUserDetails = (userId: string) => {
    setSelectedUserId(userId)
    setIsUserDetailsOpen(true)
  }

  const handleDeleteCategory = async (categoryId: string) => {
    if (confirm("Are you sure you want to delete this category? This action cannot be undone.")) {
      try {
        await apiService.deleteGlobalCategory(categoryId)
        loadData()
      } catch (err: any) {
        setError(err.message || "Failed to delete category")
      }
    }
  }

  const handleLogout = () => {
    apiService.logout()
    router.push("/login")
  }

  const renderDashboard = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">Welcome to your expense tracker admin panel</p>
      </div>
      
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-600">Loading dashboard data...</p>
          </div>
        </div>
      ) : stats ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">+{stats.monthlyStats.newUsers} new this month</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeUsers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">{Math.round((stats.activeUsers / stats.totalUsers) * 100)}% active rate</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Categories</CardTitle>
                <Tag className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalCategories}</div>
                <p className="text-xs text-muted-foreground">Total categories</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                <Home className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${stats.monthlyStats.totalExpenseAmount.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">+{stats.monthlyStats.newExpenses} new this month</p>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}

      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Download className="mr-2 h-5 w-5" />
            Export Data & Reports
          </CardTitle>
          <CardDescription>Download user data and generate reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" onClick={exportUsersData} className="justify-start">
              <UsersIcon className="mr-2 h-4 w-4" />
              Export Users
            </Button>
            <Button variant="outline" onClick={exportCategoriesData} className="justify-start">
              <Tag className="mr-2 h-4 w-4" />
              Export Categories
            </Button>
            <Button variant="outline" onClick={exportExpenseReport} className="justify-start">
              <TrendingUp className="mr-2 h-4 w-4" />
              Expense Report
            </Button>
            <Button variant="outline" onClick={exportUserActivityReport} className="justify-start">
              <Calendar className="mr-2 h-4 w-4" />
              Activity Report
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Users</CardTitle>
            <CardDescription>Latest user registrations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.recentUsers?.slice(0, 5).map((user: any) => (
                <div key={user._id} className="flex items-center space-x-4">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={`/placeholder-icon.png?height=32&width=32&text=${user.name.charAt(0)}`} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                  <Badge variant={user.isActive ? "default" : "secondary"}>
                    {user.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Popular Categories</CardTitle>
            <CardDescription>Most used expense categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {categories.slice(0, 5).map((category: any) => (
                <div key={category._id} className="flex items-center space-x-4">
                  <div 
                    className="h-4 w-4 rounded-full" 
                    style={{ backgroundColor: category.color }}
                  />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{category.name}</p>
                    <p className="text-sm text-muted-foreground">{category.expenseCount} expenses</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const renderCategories = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Categories</h2>
          <p className="text-muted-foreground">Manage expense categories</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCategoriesData}>
            <Download className="mr-2 h-4 w-4" />
            Export Categories
          </Button>
          <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Category</DialogTitle>
                <DialogDescription>Create a new expense category for users to organize their expenses.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Name</Label>
                  <Input 
                    id="name" 
                    placeholder="Category name" 
                    className="col-span-3"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="icon" className="text-right">Icon</Label>
                  <Input 
                    id="icon" 
                    placeholder="💰" 
                    className="col-span-3"
                    value={newCategory.icon}
                    onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="color" className="text-right">Color</Label>
                  <Input 
                    id="color" 
                    type="color" 
                    value={newCategory.color}
                    onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
                    className="col-span-3" 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={handleAddCategory}>Add Category</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search categories..." className="max-w-sm" />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-600">Loading categories...</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category: any) => (
            <Card key={category._id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center space-x-2">
                  <div 
                    className="h-4 w-4 rounded-full" 
                    style={{ backgroundColor: category.color }}
                  />
                  <CardTitle className="text-lg">{category.name}</CardTitle>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    {category.isDefault && (
                      <DropdownMenuItem 
                        className="text-red-600"
                        onClick={() => handleDeleteCategory(category._id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-2xl">{category.icon}</span>
                  <Badge variant={category.isDefault ? "default" : "secondary"}>
                    {category.isDefault ? "Global" : "User"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{category.expenseCount} expenses</span>
                  <span className="text-sm text-muted-foreground">
                    ${category.totalAmount.toLocaleString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )

  const renderUsers = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Users</h2>
          <p className="text-muted-foreground">Manage user accounts and permissions</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportUsersData}>
            <Download className="mr-2 h-4 w-4" />
            Export Users
          </Button>
          <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
                <DialogDescription>Create a new user account for the expense tracker.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="userName" className="text-right">Name</Label>
                  <Input 
                    id="userName" 
                    placeholder="Full name" 
                    className="col-span-3"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="userEmail" className="text-right">Email</Label>
                  <Input 
                    id="userEmail" 
                    type="email" 
                    placeholder="email@example.com" 
                    className="col-span-3"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="userPassword" className="text-right">Password</Label>
                  <Input 
                    id="userPassword" 
                    type="password" 
                    placeholder="Password" 
                    className="col-span-3"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="userRole" className="text-right">Role</Label>
                  <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value })}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={handleAddUser}>Add User</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search users..." 
          className="max-w-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-600">Loading users...</p>
          </div>
        </div>
      ) : (
        <>
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Join Date</TableHead>
                  <TableHead>Expenses</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user: any) => (
                  <TableRow key={user._id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={`/placeholder-icon.png?height=32&width=32&text=${user.name.charAt(0)}`} />
                          <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.isActive ? "default" : "secondary"}>
                        {user.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{user.role}</Badge>
                    </TableCell>
                    <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>{user.expenseCount}</TableCell>
                    <TableCell>${user.totalAmount.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewUserDetails(user._id)}>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>Edit User</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => handleDeleteUser(user._id)}
                          >
                            Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {pagination && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} users
              </p>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page === 1}
                  onClick={() => setCurrentPage(pagination.page - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page === pagination.pages}
                  onClick={() => setCurrentPage(pagination.page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="hidden w-64 bg-white shadow-sm lg:block">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center border-b px-6">
            <h1 className="text-xl font-bold text-gray-900">Expense Tracker</h1>
          </div>
          <nav className="flex-1 space-y-1 px-4 py-4">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex w-full items-center rounded-lg px-4 py-2 text-sm font-medium ${
                activeTab === "dashboard"
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Home className="mr-3 h-5 w-5" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`flex w-full items-center rounded-lg px-4 py-2 text-sm font-medium ${
                activeTab === "users"
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Users className="mr-3 h-5 w-5" />
              Users
            </button>
            <button
              onClick={() => setActiveTab("categories")}
              className={`flex w-full items-center rounded-lg px-4 py-2 text-sm font-medium ${
                activeTab === "categories"
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Tag className="mr-3 h-5 w-5" />
              Categories
            </button>
            <button
              onClick={() => setActiveTab("reports")}
              className={`flex w-full items-center rounded-lg px-4 py-2 text-sm font-medium ${
                activeTab === "reports"
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <FileText className="mr-3 h-5 w-5" />
              Reports
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`flex w-full items-center rounded-lg px-4 py-2 text-sm font-medium ${
                activeTab === "settings"
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Settings className="mr-3 h-5 w-5" />
              Settings
            </button>
          </nav>
          <div className="border-t p-4">
            <button 
              onClick={handleLogout}
              className="flex w-full items-center rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            >
              <LogOut className="mr-3 h-5 w-5" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="flex h-16 items-center justify-between px-6">
            <div className="flex items-center space-x-4">
              <h2 className="text-lg font-semibold text-gray-900 capitalize">{activeTab}</h2>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon">
                <Bell className="h-5 w-5" />
              </Button>
              <Avatar className="h-8 w-8">
                <AvatarImage src="/placeholder.svg?height=32&width=32&text=A" />
                <AvatarFallback>A</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6">
          {activeTab === "dashboard" && renderDashboard()}
          {activeTab === "users" && renderUsers()}
          {activeTab === "categories" && renderCategories()}
          {activeTab === "reports" && <ReportsPage />}
          {activeTab === "settings" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
                <p className="text-muted-foreground">Manage your application settings</p>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle>Application Settings</CardTitle>
                  <CardDescription>Configure your expense tracker settings</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Settings panel coming soon...</p>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* User Details Modal */}
      {selectedUserId && (
        <UserDetailsModal
          isOpen={isUserDetailsOpen}
          onClose={() => {
            setIsUserDetailsOpen(false)
            setSelectedUserId(null)
          }}
          userId={selectedUserId}
        />
      )}
    </div>
  )
}
