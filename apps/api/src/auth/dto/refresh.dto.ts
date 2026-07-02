import { ApiProperty } from "@nestjs/swagger";
import { IsString, MaxLength } from "class-validator";

export class RefreshDto {
  @ApiProperty({ description: "Refresh token issued at login/register" })
  @IsString()
  @MaxLength(2048)
  refreshToken!: string;
}
