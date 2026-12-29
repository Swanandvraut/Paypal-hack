const { getStore, save, dbState } = require('./mockDb');
const { v4: uuidv4 } = require('uuid');

class MockQueryBuilder {
  constructor(table) {
    this.table = table;
    this.store = getStore(table);
    this.filters = [];
    this.selectedFields = '*';
    this.orderBy = null;
    this.limitCount = null;
    this.rangeStart = 0;
    this.rangeEnd = null;
    this.isSingle = false;
    this.action = 'select';
    this.mutationData = null;
  }

  select(fields = '*') {
    this.selectedFields = fields;
    return this;
  }

  eq(column, value) {
    this.filters.push((item) => String(item[column]) === String(value));
    return this;
  }

  neq(column, value) {
    this.filters.push((item) => String(item[column]) !== String(value));
    return this;
  }

  in(column, values) {
    this.filters.push((item) => values.includes(item[column]));
    return this;
  }

  gte(column, value) {
    this.filters.push((item) => Number(item[column]) >= Number(value));
    return this;
  }

  lte(column, value) {
    this.filters.push((item) => Number(item[column]) <= Number(value));
    return this;
  }

  ilike(column, pattern) {
    const cleanPattern = pattern.replace(/%/g, '').toLowerCase();
    this.filters.push((item) => item[column] && String(item[column]).toLowerCase().includes(cleanPattern));
    return this;
  }

  order(column, { ascending = true } = {}) {
    this.orderBy = { column, ascending };
    return this;
  }

  range(start, end) {
    this.rangeStart = start;
    this.rangeEnd = end;
    return this;
  }

  limit(count) {
    this.limitCount = count;
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  insert(data) {
    this.action = 'insert';
    this.mutationData = data;
    return this;
  }

  update(data) {
    this.action = 'update';
    this.mutationData = data;
    return this;
  }

  delete() {
    this.action = 'delete';
    return this;
  }

  async execute() {
    let result = [...this.store];

    if (this.action === 'insert') {
      const itemsToInsert = Array.isArray(this.mutationData) ? this.mutationData : [this.mutationData];
      const inserted = itemsToInsert.map(item => {
        const row = {
          id: item.id || uuidv4(),
          ...item,
          created_at: item.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        this.store.push(row);
        return row;
      });
      save();
      const output = this.isSingle || !Array.isArray(this.mutationData) ? inserted[0] : inserted;
      return { data: output, error: null };
    }

    // Apply filters
    for (const filter of this.filters) {
      result = result.filter(filter);
    }

    if (this.action === 'update') {
      const updated = [];
      result.forEach(item => {
        Object.assign(item, this.mutationData, { updated_at: new Date().toISOString() });
        updated.push(item);
      });
      save();
      return { data: this.isSingle ? (updated[0] || null) : updated, error: null };
    }

    if (this.action === 'delete') {
      const deletedIds = new Set(result.map(r => r.id));
      const newStore = this.store.filter(item => !deletedIds.has(item.id));
      this.store.length = 0;
      this.store.push(...newStore);
      save();
      return { data: result, error: null };
    }

    // SELECT
    if (this.orderBy) {
      const { column, ascending } = this.orderBy;
      result.sort((a, b) => {
        if (a[column] < b[column]) return ascending ? -1 : 1;
        if (a[column] > b[column]) return ascending ? 1 : -1;
        return 0;
      });
    }

    const totalCount = result.length;

    if (this.rangeEnd !== null) {
      result = result.slice(this.rangeStart, this.rangeEnd + 1);
    } else if (this.limitCount !== null) {
      result = result.slice(0, this.limitCount);
    }

    if (this.isSingle) {
      return { data: result[0] || null, error: null, count: result.length > 0 ? 1 : 0 };
    }

    return { data: result, error: null, count: totalCount };
  }

  then(resolve, reject) {
    return this.execute().then(resolve, reject);
  }
}

// Mock auth object
const mockAuth = {
  getUser: async (token) => {
    if (!token) return { data: { user: null }, error: new Error('No token') };
    
    // Check demo tokens
    if (token === 'demo-token-student' || token.includes('student')) {
      const user = dbState.profiles.find(p => p.id === '00000000-0000-0000-0000-000000000002') || dbState.profiles[1];
      return { data: { user: { id: user.id, email: user.email } }, error: null };
    }

    if (token === 'demo-token-client' || token.includes('client')) {
      const user = dbState.profiles.find(p => p.id === '00000000-0000-0000-0000-000000000001') || dbState.profiles[0];
      return { data: { user: { id: user.id, email: user.email } }, error: null };
    }

    // Lookup profile by id if token is an id
    const matchedProfile = dbState.profiles.find(p => p.id === token || p.email === token);
    if (matchedProfile) {
      return { data: { user: { id: matchedProfile.id, email: matchedProfile.email } }, error: null };
    }

    return { data: { user: null }, error: new Error('User not found') };
  },
  signUp: async ({ email, password, options = {} }) => {
    const existing = dbState.profiles.find(p => p.email === email);
    if (existing) {
      return { data: null, error: new Error('User already exists') };
    }
    const newId = uuidv4();
    const role = options.data?.role || 'student';
    const newProfile = {
      id: newId,
      email,
      full_name: options.data?.full_name || email.split('@')[0],
      username: options.data?.username || email.split('@')[0],
      role,
      bio: '',
      location: '',
      skills: [],
      experience_level: 'beginner',
      weekly_availability: 10,
      earning_goal: 0,
      is_public: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    dbState.profiles.push(newProfile);
    save();
    return { data: { user: { id: newId, email }, session: { access_token: newId } }, error: null };
  },
  signInWithPassword: async ({ email, password }) => {
    const user = dbState.profiles.find(p => p.email === email);
    if (!user) {
      return { data: null, error: new Error('Invalid login credentials') };
    }
    return { data: { user: { id: user.id, email: user.email }, session: { access_token: user.id } }, error: null };
  }
};

const createMockClient = () => ({
  from: (table) => new MockQueryBuilder(table),
  auth: mockAuth
});

module.exports = { createMockClient, MockQueryBuilder };

