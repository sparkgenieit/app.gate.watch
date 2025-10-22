const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export interface Visitor {
  id: string;
  name: string;
  phone: string;
  flat: string;
  imageUrl: string;
  status: 'pending' | 'allowed' | 'denied';
  createdAt: string;
}

export const api = {
  async getVisitors(): Promise<Visitor[]> {
    const res = await fetch(`${API_BASE}/visitors`);
    if (!res.ok) throw new Error('Failed to fetch visitors');
    return res.json();
  },
  async createVisitor(formData: FormData): Promise<Visitor> {
    const res = await fetch(`${API_BASE}/visitors`, { method: 'POST', body: formData });
    if (!res.ok) throw new Error('Failed to create visitor');
    return res.json();
  },
  async updateVisitor(id: string, status: 'allowed' | 'denied'): Promise<Visitor> {
    const res = await fetch(`${API_BASE}/visitors/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update visitor');
    return res.json();
  },
  async savePushSubscription(sub: PushSubscriptionJSON) {
    await fetch(`${API_BASE}/push-subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sub),
    });
  },
};
