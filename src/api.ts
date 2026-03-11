import { User, Expense, AnalyticsSummary } from './types';

const getAuthHeader = () => {
  const token = localStorage.getItem('expense_tracker_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const handleResponse = async (res: Response) => {
  if (!res.ok) {
    let errorMessage = 'Something went wrong';
    try {
      const error = await res.json();
      if (error.details && Array.isArray(error.details) && error.details.length > 0) {
        // Show the first validation error message if available
        errorMessage = error.details[0].message || error.message || errorMessage;
      } else {
        errorMessage = error.message || errorMessage;
      }
    } catch (e) {
      errorMessage = res.statusText || errorMessage;
    }
    
    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem('expense_tracker_token');
    }
    
    throw new Error(errorMessage);
  }
  return res.json();
};

export const api = {
  auth: {
    register: (data: any): Promise<{ user: User, token: string }> => 
      fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(handleResponse),
    
    login: (data: any): Promise<{ user: User, token: string }> => 
      fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(handleResponse),
    
    me: (): Promise<{ user: User }> => 
      fetch('/api/auth/me', { 
        headers: { ...getAuthHeader() } 
      }).then(handleResponse),
  },
  
  expenses: {
    list: (params: any = {}): Promise<{ expenses: Expense[], pagination: any }> => {
      const query = new URLSearchParams(params).toString();
      return fetch(`/api/expenses?${query}`, { 
        headers: { ...getAuthHeader() } 
      }).then(handleResponse);
    },

    get: (id: number): Promise<Expense> =>
      fetch(`/api/expenses/${id}`, {
        headers: { ...getAuthHeader() }
      }).then(handleResponse),
    
    create: (data: Partial<Expense>): Promise<Expense> => 
      fetch('/api/expenses', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify(data)
      }).then(handleResponse),
    
    update: (id: number, data: Partial<Expense>): Promise<void> => 
      fetch(`/api/expenses/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify(data)
      }).then(handleResponse),
    
    delete: (id: number): Promise<void> => 
      fetch(`/api/expenses/${id}`, { 
        method: 'DELETE',
        headers: { ...getAuthHeader() }
      }).then(handleResponse),

    export: (): Promise<Blob> =>
      fetch('/api/expenses/export', {
        headers: { ...getAuthHeader() }
      }).then(async res => {
        if (!res.ok) {
          const error = await res.json().catch(() => ({ message: 'Export failed' }));
          throw new Error(error.message || 'Export failed');
        }
        return res.blob();
      }),
  },
  
  budgets: {
    list: (month?: string): Promise<{ budgets: any[], totalSpent: number, month: string }> => 
      fetch(`/api/budgets?month=${month || ''}`, { 
        headers: { ...getAuthHeader() }
      }).then(handleResponse),
    
    set: (data: { category: string, limit_amount: number, month?: string }): Promise<void> =>
      fetch('/api/budgets', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify(data)
      }).then(handleResponse),
    
    delete: (id: number): Promise<void> =>
      fetch(`/api/budgets/${id}`, {
        method: 'DELETE',
        headers: { ...getAuthHeader() }
      }).then(handleResponse),
  },

  analytics: {
    summary: (): Promise<AnalyticsSummary> => 
      fetch('/api/analytics/summary', { 
        headers: { ...getAuthHeader() }
      }).then(handleResponse),
    
    insights: (year?: number): Promise<any> => {
      const query = year ? `?year=${year}` : '';
      return fetch(`/api/analytics/insights${query}`, {
        headers: { ...getAuthHeader() }
      }).then(handleResponse);
    },
  }
};
