/** In-memory registry of connected guests. Ephemeral by design: nothing here is persisted. */
const bySocket = new Map();
const byGuest = new Map();

export function register(user) {
  bySocket.set(user.socketId, user);
  byGuest.set(user.guestId, user);
}

export function unregister(user) {
  bySocket.delete(user.socketId);
  if (byGuest.get(user.guestId) === user) byGuest.delete(user.guestId);
}

export const getBySocket = (id) => bySocket.get(id);
export const getByGuest = (id) => byGuest.get(id);
export const onlineCount = () => bySocket.size;
export const allUsers = () => bySocket.values();
