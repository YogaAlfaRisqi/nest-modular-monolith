export class AuthResponseDto {
  accessToken!: string;
  refreshToken!: string;
  user!: {
    id: string;
    tenantId: string;
    email: string;
    status: string;
  };
}
