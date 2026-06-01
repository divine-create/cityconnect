import { IsNotEmpty, IsString } from 'class-validator';

export class GoogleLoginDto {
  /**
   * The Google ID token (a JWT) obtained client-side via Google Sign-In.
   * The server verifies this against GOOGLE_CLIENT_ID and reads the identity
   * from the verified payload — we never trust a raw email/name/google_id sent
   * by the client, since those can be forged.
   */
  @IsString()
  @IsNotEmpty()
  id_token: string;
}
