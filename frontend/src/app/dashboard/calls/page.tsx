'use client';

import { useAuth } from '@/lib/auth-provider';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TwilioCredential } from '@/types';
import { Phone, Loader2 } from 'lucide-react';

export default function CallsPage() {
  const { user } = useAuth();
  const [credentials, setCredentials] = useState<TwilioCredential[]>([]);
  const [selectedCredential, setSelectedCredential] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [callSid, setCallSid] = useState('');
  const [callDuration, setCallDuration] = useState(1);

  useEffect(() => {
    api.get<TwilioCredential[]>('/api/credentials').then((res) => {
      if (res.success && res.data) {
        setCredentials(res.data);
      }
    });
  }, []);

  const handleInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await api.post<{ sid: string; status: string }>('/api/calls/initiate', {
        credentialId: selectedCredential,
        to,
      });

      if (res.success && res.data) {
        setCallSid(res.data.sid);
        setMessage(`Call initiated! SID: ${res.data.sid}`);
      } else {
        setError(res.message || 'Failed to initiate call');
      }
    } catch (err) {
      setError('Failed to initiate call');
    } finally {
      setLoading(false);
    }
  };

  const handleEnd = async () => {
    if (!callSid) return;
    setLoading(true);

    try {
      const res = await api.post<{ sid: string; duration: number; cost: number }>('/api/calls/end', {
        callSid,
        duration: callDuration,
      });

      if (res.success && res.data) {
        setMessage(`Call ended! Duration: ${res.data.duration} min, Cost: $${res.data.cost}`);
        setCallSid('');
        setTo('');
      } else {
        setError(res.message || 'Failed to end call');
      }
    } catch (err) {
      setError('Failed to end call');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Make Calls</h1>
        <p className="text-muted-foreground">Make calls using your Twilio credentials</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Initiate Call</CardTitle>
          <CardDescription>
            Your balance: ${user?.credits.toFixed(2)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleInitiate} className="space-y-4">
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
            {!callSid && (
              <>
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
                <Button type="submit" disabled={loading || !selectedCredential}>
                  <Phone className="mr-2 h-4 w-4" />
                  Initiate Call
                </Button>
              </>
            )}
            {callSid && (
              <div className="space-y-4">
                <div className="p-3 text-sm bg-blue-100 text-blue-800 rounded-md">
                  Call in progress: {callSid}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min={1}
                    value={callDuration}
                    onChange={(e) => setCallDuration(Number(e.target.value))}
                    required
                  />
                </div>
                <Button type="button" onClick={handleEnd} disabled={loading}>
                  <Loader2 className="mr-2 h-4 w-4" />
                  End Call
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}