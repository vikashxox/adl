const DB_NAME = 'LoanUtilizationDB';
const STORE_OFFLINE = 'offline_submissions';
const STORE_META = 'meta';

export const openDB = () => {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_OFFLINE)) {
        db.createObjectStore(STORE_OFFLINE, { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
  });
};

export const saveOfflineSubmission = async (payload) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_OFFLINE, 'readwrite');
    const store = tx.objectStore(STORE_OFFLINE);
    const req = store.add({
      ...payload,
      createdAt: new Date().toISOString(),
      synced: false,
    });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
};

export const getOfflineSubmissions = async () => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_OFFLINE, 'readonly');
    const req = tx.objectStore(STORE_OFFLINE).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
};

export const markSynced = async (id) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_OFFLINE, 'readwrite');
    const store = tx.objectStore(STORE_OFFLINE);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const row = getReq.result;
      if (row) {
        row.synced = true;
        store.put(row);
      }
      resolve();
    };
    getReq.onerror = () => reject(getReq.error);
  });
};

export const deleteOfflineSubmission = async (id) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_OFFLINE, 'readwrite');
    const req = tx.objectStore(STORE_OFFLINE).delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
};

export const getPendingCount = async () => {
  const list = await getOfflineSubmissions();
  return list.filter((x) => !x.synced).length;
};

export const getUnsyncedSubmissions = async () => {
  const list = await getOfflineSubmissions();
  return list.filter((x) => !x.synced);
};

export const deleteOfflineSubmissionById = async (id) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_OFFLINE, 'readwrite');
    const req = tx.objectStore(STORE_OFFLINE).delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
};

