export type JwtPayload = {
  /** ID unik pengguna */
  sub: string;

  /** Email pengguna */
  email: string;

  /** ID sesi aktif (untuk validasi & revokasi) */
  sessionId: string;

  /** Daftar nama role yang dimiliki pengguna */
  roles: string[];

  /** Daftar permission granular yang dimiliki pengguna */
  permissions: string[];

  /** Issued At — timestamp pembuatan token (Unix) */
  iat?: number;

  /** Expiration — timestamp kadaluarsa token (Unix) */
  exp?: number;
};
