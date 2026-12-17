'use client';

import { useAuth } from '@/lib/auth-provider';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { CreditCard, Plus } from 'lucide-react';

export default function CreditsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<{ credits: number; transactions: any[] }>('/api/credits').then((res) => {
      if (res.success && res.data) {
        setTransactions(res.data.transactions);
      }
    });
  }, []);

  const handleAddCredits = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await api.post<{ credits: number }>('/api/credits/add', {
        amount: Number(amount),
      });

      if (res.success) {
        setMessage(`Added ${formatCurrency(Number(amount))} in credits`);
        setAmount('');
        api.get<{ credits: number; transactions: any[] }>('/api/credits').then((res) => {
          if (res.success && res.data) {
            setTransactions(res.data.transactions);
          }
        });
      } else {
        setError(res.message || 'Failed to add credits');
      }
    } catch (err) {
      setError('Failed to add credits');
    } finally {
      setLoading(false);
    }
  };

  const creditPackages = [
    { amount: 10, label: '$10' },
    { amount: 25, label: '$25' },
    { amount: 50, label: '$50' },
    { amount: 100, label: '$100' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Credits</h1>
        <p className="text-muted-foreground">Manage your credits and purchase more</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Current Balance</CardTitle>
            <CardDescription>Your available credits</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatCurrency(user?.credits || 0)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Credits</CardTitle>
          <CardDescription>Purchase credits for SMS and calls</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddCredits} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                {error}
              </div>
            )}
            {message && (
              <div className="p-3 text-sm bg-green-100 text-green-800 rounded-md">
                {message}
              </div>
            )}
            <div className="flex gap-2">
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount"
                min={1}
                required
              />
              <Button type="submit" disabled={loading}>
                {loading ? 'Adding...' : 'Add Credits'}
              </Button>
            </div>
            <div className="flex gap-2">
              {creditPackages.map((pkg) => (
                <Button
                  key={pkg.amount}
                  type="button"
                  variant="outline"
                  onClick={() => setAmount(String(pkg.amount))}
                >
                  {pkg.label}
                </Button>
              ))}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-muted-foreground">No transactions yet</p>
          ) : (
            <div className="space-y-4">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{tx.type.replace('_', ' ')}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(tx.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {tx.status === 'COMPLETED' ? '+' : ''}
                      {formatCurrency(tx.amount)}
                    </p>
                    <p className="text-xs text-muted-foreground">{tx.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}