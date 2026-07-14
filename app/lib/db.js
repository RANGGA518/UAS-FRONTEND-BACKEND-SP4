// This file is a client-side stub. Server code should import from `db.server`.

const db = {
  execute: async () => {
    throw new Error(
      "Do not import '@/app/lib/db' on the client. Import '@/app/lib/db.server' from server code."
    );
  },
};

export default db;