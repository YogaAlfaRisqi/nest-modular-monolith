export type RequestUser = {
  /** ID unik pengguna */
  id: string;

  /** Email pengguna */
  email: string;

  /** ID sesi yang sedang aktif */
  sessionId: string;

  /** Daftar nama role */
  roles: string[];

  /** Daftar permission granular */
  permissions: string[];
};
