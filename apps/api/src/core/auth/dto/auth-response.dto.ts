export class AuthUserDto {
  id: string;
  phone: string;
  name: string | null;
  district_id: string | null;
}

export class AuthResponseDto {
  access_token: string;
  refresh_token: string;
  user: AuthUserDto;
}
