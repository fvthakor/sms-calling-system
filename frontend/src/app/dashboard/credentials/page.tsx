'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TwilioCredential } from '@/types';
import { Key, Plus, Trash2, Edit } from 'lucide-react';

export default function CredentialsPage() {
  const [credentials, setCredentials] = useState<TwilioCredential[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [accountSid, setAccountSid] = useState('');
  const [authToken, setAuthToken] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCredentials();
  }, []);

  const loadCredentials = () => {
    api.get<TwilioCredential[]>('/api/credentials').then((res) => {
      if (res.success && res.data) {
        setCredentials(res.data);
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post<TwilioCredential>('/api/credentials', {
        accountSid,
        authToken,
        phoneNumber,
      });

      if (res.success) {
        loadCredentials();
        resetForm();
      } else {
        setError(res.message || 'Failed to add credential');
      }
    } catch (err) {
      setError('Failed to add credential');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this credential?')) return;

    try {
      const res = await api.delete<void>(`/api/credentials/${id}`);
      if (res.success) {
        loadCredentials();
      }
    } catch (err) {
      console.error('Failed to delete credential');
    }
  };

  const handleToggleActive = async (cred: TwilioCredential) => {
    try {
      await api.put(`/api/credentials/${cred.id}`, {
        isActive: !cred.isActive,
      });
      loadCredentials();
    } catch (err) {
      console.error('Failed to update credential');
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setAccountSid('');
    setAuthToken('');
    setPhoneNumber('');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Twilio Credentials</h1>
          <p className="text-muted-foreground">Manage your Twilio credentials</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Credential
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Edit Credential' : 'Add New Credential'}</CardTitle>
            <CardDescription>
              Enter your Twilio account credentials (auth token will be encrypted)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="accountSid">Account SID</Label>
                <Input
                  id="accountSid"
                  value={accountSid}
                  onChange={(e) => setAccountSid(e.target.value)}
                  placeholder="AC..."
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="authToken">Auth Token</Label>
                <Input
                  id="authToken"
                  type="password"
                  value={authToken}
                  onChange={(e) => setAuthToken(e.target.value)}
                  placeholder="••••••••••••••••"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+1234567890"
                  required
                />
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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {credentials.map((cred) => (
          <Card key={cred.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base flex items-center gap-2">
                <Key className="h-4 w-4" />
                {cred.phoneNumber}
              </CardTitle>
              <button
                onClick={() => handleToggleActive(cred)}
                className={`text-xs px-2 py-1 rounded ${
                  cred.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {cred.isActive ? 'Active' : 'Inactive'}
              </button>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                SID: {cred.accountSid}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Added: {new Date(cred.createdAt).toLocaleDateString()}
              </p>
              <div className="flex gap-2 mt-4">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(cred.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {credentials.length === 0 && !showForm && (
        <Card>
          <CardContent className="py-10 text-center">
            <Key className="h-12 w-12 mx-auto text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">No credentials added yet</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}