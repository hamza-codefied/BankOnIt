"use client"

import { useEffect, useState } from "react"
import { collection, getDocs, addDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "./auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { LogOut, Users, DollarSign, Building2, Plus, RefreshCw } from "lucide-react"

interface User {
  id: string
  firstname: string
  lastname: string
  email: string
  organization: string
  donationAmount: number
  createdAt?: Date
}

export function Dashboard() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [addingUser, setAddingUser] = useState(false)
  const { logout } = useAuth()

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const usersCollection = collection(db, "users")
      const usersSnapshot = await getDocs(usersCollection)
      const usersData = usersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as User[]

      setUsers(usersData)
    } catch (error: any) {
      setError("Failed to fetch users: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const addSampleUser = async () => {
    try {
      setAddingUser(true)
      const sampleUsers = [
        {
          firstName: "John",
          lastName: "Doe",
          email: "john.doe@example.com",
          organization: "Tech Corp",
          donationAmount: 1500,
        },
        {
          firstName: "Jane",
          lastName: "Smith",
          email: "jane.smith@nonprofit.org",
          organization: "Community Foundation",
          donationAmount: 2500,
        },
        {
          firstName: "Michael",
          lastName: "Johnson",
          email: "michael.j@startup.com",
          organization: "Innovation Labs",
          donationAmount: 750,
        },
      ]

      const randomUser = sampleUsers[Math.floor(Math.random() * sampleUsers.length)]
      await addDoc(collection(db, "users"), {
        ...randomUser,
        createdAt: new Date(),
      })

      await fetchUsers() // Refresh the list
    } catch (error: any) {
      setError("Failed to add sample user: " + error.message)
    } finally {
      setAddingUser(false)
    }
  }

  const totalDonations = users.reduce((sum, user) => sum + (user.donationAmount || 0), 0)
  const totalUsers = users.length
  const uniqueOrganizations = new Set(users.map((user) => user.organization)).size

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error("Failed to logout:", error)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-secondary">Bank On It</h1>
            <p className="text-sm text-muted-foreground">Admin Dashboard</p>
          </div>
          <Button onClick={handleLogout} variant="outline" className="flex items-center gap-2 bg-transparent">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{totalUsers}</div>
              <p className="text-xs text-muted-foreground">Registered users in the system</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Donations</CardTitle>
              <DollarSign className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">${totalDonations.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Total amount donated</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Organizations</CardTitle>
              <Building2 className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{uniqueOrganizations}</div>
              <p className="text-xs text-muted-foreground">Unique organizations represented</p>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>User Data</CardTitle>
                <CardDescription>Complete list of registered users and their information</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={fetchUsers}
                  variant="outline"
                  size="sm"
                  disabled={loading}
                  className="flex items-center gap-2 bg-transparent"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
             
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div>
                <span className="ml-2 text-muted-foreground">Loading users...</span>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-destructive">{error}</p>
                <Button onClick={fetchUsers} className="mt-4 bg-secondary hover:bg-secondary/90">
                  Retry
                </Button>
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No users found</p>
                <Button onClick={addSampleUser} disabled={addingUser} className="bg-secondary hover:bg-secondary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  {addingUser ? "Adding..." : "Add Sample User"}
                </Button>
              </div>
            ) : (
              <div className="rounded-md border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="text-foreground">First Name</TableHead>
                      <TableHead className="text-foreground">Last Name</TableHead>
                      <TableHead className="text-foreground">Email</TableHead>
                      <TableHead className="text-foreground">Organization</TableHead>
                      <TableHead className="text-foreground text-right">Donation Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id} className="hover:bg-muted/30">
                        <TableCell className="font-medium text-foreground">{user.firstname || "N/A"}</TableCell>
                        <TableCell className="text-foreground">{user.lastname || "N/A"}</TableCell>
                        <TableCell className="text-foreground">{user.email || "N/A"}</TableCell>
                        <TableCell className="text-foreground">{user.organization || "N/A"}</TableCell>
                        <TableCell className="text-right text-foreground">
                          ${(user.donationAmount || 0).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
