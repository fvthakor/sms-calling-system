'use client';

import { useAuth } from '@/lib/auth-provider';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TwilioCredential } from '@/types';
import { MessageSquare, Loader2 } from 'lucide-react';

export default function SmsPage() {
  const { user } = useAuth();
  const [credentials, setCredentials] = useState<TwilioCredential[]>([]);
  const [selectedCredential, setSelectedCredential] = useState('');
  const [to, setTo] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<TwilioCredential[]>('/api/credentials').then((res) => {
      if (res.success && res.data) {
        setCredentials(res.data);
      }
    });
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await api.post<{ sid: string; status: string; cost: number }>('/api/sms/send', {
      credentialId: selectedCredential,
      to,
      body,
      });

      if (res.success) {
        setMessage(`SMS sent successfully! Cost: $${res.data?.cost}`);
        setTo('');
        setBody('');
      } else {
        setError(res.message || 'Failed to send SMS');
      }
    } catch (err) {
      setError('Failed to send SMS');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Send SMS</h1>
        <p className="text-muted-foreground">Send SMS using your Twilio credentials</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Send Message</CardTitle>
          <CardDescription>
            Your balance: ${user?.credits.toFixed(2)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSend} className="space-y-4">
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
            <div className="space-y-2">
              <Label htmlFor="credential">Twilio Credential</Label>
              <Select
                value={selectedCredential}
                onValueChange={setSelectedCredential}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a credential" />
                </SelectTrigger>
                <SelectContent>
                  {credentials.map((cred) => (
                    <SelectItem key={cred.id} value={cred.id}>
                      {cred.phoneNumber} ({cred.accountSid})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="to">To</Label>
              <Input
                id="to"
                type="tel"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="+1234567890"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="body">Message</Label>
              <Textarea
                id="body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Enter your message..."
                maxLength={1600}
                required
              />
              <p className="text-xs text-muted-foreground">
                {body.length}/1600 characters
              </p>
            </div>
            <Button type="submit" disabled={loading || !selectedCredential}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Send SMS
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}