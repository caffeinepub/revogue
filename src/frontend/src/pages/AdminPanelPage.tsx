import { useState } from 'react';
import {
  useGetAllUsers,
  useGetAllProducts,
  useGetAllOrders,
  useAdminUpdateUserRole,
  useUpdateProduct,
  useRemoveProduct,
  useUpdateOrderStatus,
} from '@/hooks/useQueries';
import RequireAdmin from '@/components/auth/RequireAdmin';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Trash2 } from 'lucide-react';
import { UserRole, OrderStatus } from '@/backend';
import type { Product } from '@/backend';

function AdminPanelContent() {
  const { data: users = [], isLoading: usersLoading } = useGetAllUsers();
  const { data: products = [], isLoading: productsLoading } = useGetAllProducts();
  const { data: orders = [], isLoading: ordersLoading } = useGetAllOrders();
  const updateUserRole = useAdminUpdateUserRole();
  const updateProduct = useUpdateProduct();
  const removeProduct = useRemoveProduct();
  const updateOrderStatus = useUpdateOrderStatus();

  const handleRoleChange = async (userPrincipal: string, newRole: UserRole) => {
    try {
      await updateUserRole.mutateAsync({
        userPrincipal,
        role: newRole,
      });
    } catch (error) {
      console.error('Failed to update user role:', error);
      alert('Failed to update user role. Please try again.');
    }
  };

  const handleToggleProductAvailability = async (product: Product) => {
    try {
      await updateProduct.mutateAsync({
        productId: product.id,
        product: {
          ...product,
          available: !product.available,
        },
      });
    } catch (error) {
      console.error('Failed to update product:', error);
      alert('Failed to update product. Please try again.');
    }
  };

  const handleDeleteProduct = async (productId: bigint) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      await removeProduct.mutateAsync(productId);
    } catch (error) {
      console.error('Failed to delete product:', error);
      alert('Failed to delete product. Please try again.');
    }
  };

  const handleOrderStatusChange = async (orderId: bigint, newStatus: OrderStatus) => {
    try {
      await updateOrderStatus.mutateAsync({
        orderId,
        status: newStatus,
      });
    } catch (error) {
      console.error('Failed to update order status:', error);
      alert('Failed to update order status. Please try again.');
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case UserRole.admin:
        return 'Admin';
      case UserRole.user:
        return 'Seller';
      case UserRole.guest:
        return 'Buyer';
      default:
        return role;
    }
  };

  return (
    <div className="min-h-screen pt-24 px-6 lg:px-16 pb-16">
      <div className="container mx-auto max-w-7xl">
        <h1 className="text-3xl font-semibold mb-8">Admin Panel</h1>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            {usersLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading users...</p>
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-12 bg-card border border-border rounded-lg">
                <p className="text-muted-foreground">No users found.</p>
              </div>
            ) : (
              <div className="bg-card border border-border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Display Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Principal</TableHead>
                      <TableHead>Role</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.principal.toString()}>
                        <TableCell className="font-medium">{user.displayName}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell className="font-mono text-xs">{user.principal.toString().slice(0, 20)}...</TableCell>
                        <TableCell>
                          <Select
                            value={UserRole.user}
                            onValueChange={(value) => handleRoleChange(user.principal.toString(), value as UserRole)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={UserRole.guest}>Buyer</SelectItem>
                              <SelectItem value={UserRole.user}>Seller</SelectItem>
                              <SelectItem value={UserRole.admin}>Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          <TabsContent value="products">
            {productsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading products...</p>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12 bg-card border border-border rounded-lg">
                <p className="text-muted-foreground">No products found.</p>
              </div>
            ) : (
              <div className="bg-card border border-border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Seller</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Available</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id.toString()}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell className="font-mono text-xs">{product.seller.toString().slice(0, 15)}...</TableCell>
                        <TableCell>₹{product.price.toLocaleString()}</TableCell>
                        <TableCell>
                          <Switch
                            checked={product.available}
                            onCheckedChange={() => handleToggleProductAvailability(product)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteProduct(product.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          <TabsContent value="orders">
            {ordersLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12 bg-card border border-border rounded-lg">
                <p className="text-muted-foreground">No orders found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id.toString()} className="bg-card border border-border rounded-lg p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold">Order #{order.id.toString()}</h3>
                        <p className="text-sm text-muted-foreground font-mono">
                          Buyer: {order.buyer.toString().slice(0, 20)}...
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-gold font-medium mb-2">₹{order.total.toLocaleString()}</p>
                        <Select
                          value={order.status}
                          onValueChange={(value) => handleOrderStatusChange(order.id, value as OrderStatus)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={OrderStatus.pending}>Pending</SelectItem>
                            <SelectItem value={OrderStatus.paid}>Paid</SelectItem>
                            <SelectItem value={OrderStatus.cancelled}>Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Items ({order.products.length}):</p>
                      {order.products.map((product) => (
                        <div key={product.id.toString()} className="text-sm text-muted-foreground">
                          • {product.name} - ₹{product.price.toLocaleString()}
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-sm font-medium mb-1">Shipping Address:</p>
                      <p className="text-sm text-muted-foreground whitespace-pre-line">{order.shippingAddress}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default function AdminPanelPage() {
  return (
    <RequireAdmin>
      <AdminPanelContent />
    </RequireAdmin>
  );
}
