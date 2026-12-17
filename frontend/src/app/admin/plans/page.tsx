'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-provider';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plan } from '@/types';
import { Plus, Trash2, Edit } from 'lucide-react';

export default function AdminPlansPage() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [smsLimit, setSmsLimit] = useState(0);
  const [callLimit, setCallLimit] = useState(0);
  const [price, setPrice] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = () => {
    api.get<Plan[]>('/api/plans').then((res) => {
      if (res.success && res.data) {
        setPlans(res.data);
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post<Plan>('/api/plans', {
        name,
        description,
        smsLimit,
        callLimit,
        price,
        isActive,
      });

      if (res.success) {
        loadPlans();
        resetForm();
      } else {
        setError(res.message || 'Failed to create plan');
      }
    } catch (err) {
      setError('Failed to create plan');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this plan?')) return;

    try {
      const res = await api.delete<void>(`/api/plans/${id}`);
      if (res.success) {
        loadPlans();
      }
    } catch (err) {
      console.error('Failed to delete plan');
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setName('');
    setDescription('');
    setSmsLimit(0);
    setCallLimit(0);
    setPrice(0);
    setIsActive(true);
  };

  if (user?.role !== 'SUPERADMIN') {
    return <div>Access denied. Admin only.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Plans</h1>
          <p className="text-muted-foreground">Manage subscription plans</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Plan
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Edit Plan' : 'Create New Plan'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price</Label>
                  <Input
                    id="price"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="smsLimit">SMS Limit (0 = unlimited)</Label>
                  <Input
                    id="smsLimit"
                    type="number"
                    value={smsLimit}
                    onChange={(e) => setSmsLimit(Number(e.target.value))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="callLimit">Call Limit (0 = unlimited)</Label>
                  <Input
                    id="callLimit"
                    type="number"
                    value={callLimit}
                    onChange={(e) => setCallLimit(Number(e.target.value))}
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : 'Save'}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-lg">{plan.name}</CardTitle>
              <button
                onClick={() => handleDelete(plan.id)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {plan.description || 'No description'}
              </p>
              <div className="mt-4 space-y-1">
                <p className="text-sm">
                  <strong>SMS:</strong> {plan.smsLimit === 0 ? 'Unlimited' : plan.smsLimit}
                </p>
                <p className="text-sm">
                  <strong>Calls:</strong> {plan.callLimit === 0 ? 'Unlimited' : plan.callLimit}
                </p>
                <p className="text-sm">
                  <strong>Price:</strong> ${plan.price}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {plans.length === 0 && !showForm && (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-muted-foreground">No plans created yet</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}