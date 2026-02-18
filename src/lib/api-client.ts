// Local API Client (replaces Supabase)
const API_URL = 'http://localhost:3001/api';

class APIClient {
  private token: string | null;

  constructor() {
    this.token = localStorage.getItem('authToken');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('authToken');
  }

  async request(endpoint: string, options: RequestInit = {}) {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  // Auth
  async signup(email: string, password: string, displayName: string, role = 'user') {
    const data = await this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, displayName, role }),
    });
    this.setToken(data.token);
    return data;
  }

  async login(email: string, password: string) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.token);
    return data;
  }

  async logout() {
    this.clearToken();
  }

  // Cases
  async getCases() {
    return this.request('/cases');
  }

  async getCase(id: string) {
    return this.request(`/cases/${id}`);
  }

  async createCase(caseData: Record<string, unknown>) {
    return this.request('/cases', {
      method: 'POST',
      body: JSON.stringify(caseData),
    });
  }

  async updateCase(id: string, updates: Record<string, unknown>) {
    return this.request(`/cases/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  // Hearings
  async getHearings(caseId: string) {
    return this.request(`/cases/${caseId}/hearings`);
  }

  async createHearing(hearingData: Record<string, unknown>) {
    return this.request('/hearings', {
      method: 'POST',
      body: JSON.stringify(hearingData),
    });
  }

  // Evidence
  async getEvidence(caseId: string) {
    return this.request(`/cases/${caseId}/evidence`);
  }

  async submitEvidence(evidenceData: Record<string, unknown>) {
    return this.request('/evidence', {
      method: 'POST',
      body: JSON.stringify(evidenceData),
    });
  }

  // Notifications
  async getNotifications() {
    return this.request('/notifications');
  }

  async markNotificationRead(id: string) {
    return this.request(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }

  // Activities
  async getCaseActivities(caseId: string) {
    return this.request(`/cases/${caseId}/activities`);
  }

  // Stats
  async getStats() {
    return this.request('/stats');
  }
}

export const apiClient = new APIClient();
